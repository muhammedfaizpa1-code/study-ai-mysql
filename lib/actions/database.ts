'use server'

import { query, queryOne, execute, generateId } from '@/lib/mysql/db'
import { getSession } from '@/lib/auth/session'
import { clearSession } from '@/lib/auth/session'
import { revalidatePath } from 'next/cache'
import type {
  Subject,
  Topic,
  StudyPlan,
  StudyTask,
  DashboardStats,
  Profile,
  Subscription,
  StudentPreferences,
} from '@/lib/types/database'

// =============================================
// AUTH & PROFILE
// =============================================

export async function getCurrentUser() {
  const session = await getSession()
  if (!session) return null
  return { id: session.id, email: session.email, role: session.role }
}

export async function getProfile() {
  const session = await getSession()
  if (!session) return null
  return queryOne<Profile>(
    'SELECT * FROM profiles WHERE id = ?',
    [session.id]
  )
}

export async function getCurrentProfile() {
  const session = await getSession()
  if (!session) return null
  return queryOne(
    'SELECT full_name, email, phone, school, avatar_url FROM profiles WHERE id = ?',
    [session.id]
  )
}

export async function updateUserProfile(updates: { full_name?: string; phone?: string; school?: string }) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const fields = Object.entries(updates)
    .filter(([, v]) => v !== undefined)
    .map(([k]) => `${k} = ?`)
    .join(', ')
  const values = Object.values(updates).filter((v) => v !== undefined)

  if (!fields) return

  await execute(
    `UPDATE profiles SET ${fields} WHERE id = ?`,
    [...values, session.id]
  )
  revalidatePath('/dashboard/settings')
}

export async function getUserSubscription() {
  const session = await getSession()
  if (!session) return { tier: 'free' as const, startDate: null, endDate: null }

  const data = await queryOne<{ tier: string; started_at: string; expires_at: string | null; status: string }>(
    "SELECT tier, started_at, expires_at, status FROM subscriptions WHERE user_id = ? AND status = 'active'",
    [session.id]
  )

  if (!data || data.tier !== 'pro') {
    return { tier: 'free' as const, startDate: null, endDate: null }
  }

  return {
    tier: data.tier as 'free' | 'pro',
    startDate: data.started_at,
    endDate: data.expires_at,
  }
}

export async function updateSubscriptionTier(
  tier: 'free' | 'pro',
  paymentDetails?: {
    orderId?: string
    paymentId?: string
    startDate?: string
    endDate?: string
  }
) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const existing = await queryOne(
    'SELECT id FROM subscriptions WHERE user_id = ?',
    [session.id]
  )

  const amount = tier === 'pro' ? 19900 : 0
  const razorpay_subscription_id = paymentDetails?.orderId ?? null
  const razorpay_payment_id = paymentDetails?.paymentId ?? null
  const started_at = paymentDetails?.startDate ?? new Date().toISOString()
  const expires_at = paymentDetails?.endDate ?? null

  if (existing) {
    await execute(
      `UPDATE subscriptions SET tier=?, status='active', amount=?, currency='INR',
       razorpay_subscription_id=?, razorpay_payment_id=?, started_at=?, expires_at=?
       WHERE user_id=?`,
      [tier, amount, razorpay_subscription_id, razorpay_payment_id, started_at, expires_at, session.id]
    )
  } else {
    await execute(
      `INSERT INTO subscriptions (id, user_id, tier, status, amount, currency,
       razorpay_subscription_id, razorpay_payment_id, started_at, expires_at)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [generateId(), session.id, tier, 'active', amount, 'INR',
       razorpay_subscription_id, razorpay_payment_id, started_at, expires_at]
    )
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/settings')
}

export async function getSubscription() {
  const session = await getSession()
  if (!session) return null
  return queryOne<Subscription>(
    'SELECT * FROM subscriptions WHERE user_id = ?',
    [session.id]
  )
}

export async function getPreferences() {
  const session = await getSession()
  if (!session) return null
  return queryOne<StudentPreferences>(
    'SELECT * FROM student_preferences WHERE user_id = ?',
    [session.id]
  )
}

export async function updateProfile(updates: Partial<Profile>) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const allowed = ['full_name', 'phone', 'school', 'avatar_url']
  const filtered = Object.fromEntries(
    Object.entries(updates).filter(([k]) => allowed.includes(k))
  )

  if (Object.keys(filtered).length === 0) return

  const fields = Object.keys(filtered).map((k) => `${k} = ?`).join(', ')
  const values = Object.values(filtered)

  await execute(`UPDATE profiles SET ${fields} WHERE id = ?`, [...values, session.id])
  revalidatePath('/dashboard')
  return getProfile()
}

export async function updatePreferences(updates: Partial<StudentPreferences>) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const allowed = [
    'daily_study_hours', 'session_length', 'break_interval', 'preferred_time',
    'difficulty_preference', 'notifications_enabled', 'email_reminders',
    'study_days_per_week', 'study_start_time', 'study_end_time',
    'preferred_time_slots', 'onboarding_completed',
  ]

  const filtered: Record<string, any> = {}
  for (const [k, v] of Object.entries(updates)) {
    if (allowed.includes(k)) {
      filtered[k] = k === 'preferred_time_slots' && Array.isArray(v) ? JSON.stringify(v) : v
    }
  }

  if (Object.keys(filtered).length === 0) return

  const fields = Object.keys(filtered).map((k) => `${k} = ?`).join(', ')
  const values = Object.values(filtered)

  await execute(`UPDATE student_preferences SET ${fields} WHERE user_id = ?`, [...values, session.id])
  revalidatePath('/dashboard/settings')
  return getPreferences()
}

// =============================================
// SUBJECTS
// =============================================

export async function getSubjects() {
  const session = await getSession()
  if (!session) return []
  return query<Subject>(
    "SELECT * FROM subjects WHERE user_id = ? AND is_active = TRUE ORDER BY created_at DESC",
    [session.id]
  )
}

export async function getSubjectById(id: string) {
  const session = await getSession()
  if (!session) return null
  return queryOne<Subject>(
    'SELECT * FROM subjects WHERE id = ? AND user_id = ?',
    [id, session.id]
  )
}

export async function createSubject(subject: {
  name: string; color?: string; priority?: number; exam_date?: string | null
}) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const id = generateId()
  await execute(
    `INSERT INTO subjects (id, user_id, name, color, priority, exam_date)
     VALUES (?,?,?,?,?,?)`,
    [id, session.id, subject.name, subject.color || '#4F46E5', subject.priority || 1, subject.exam_date || null]
  )
  revalidatePath('/dashboard/subjects')
  return getSubjectById(id)
}

export async function updateSubject(id: string, updates: Partial<Subject>) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const allowed = ['name', 'color', 'priority', 'exam_date', 'total_topics', 'completed_topics', 'progress_percentage', 'is_active']
  const filtered = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)))
  if (!Object.keys(filtered).length) return

  const fields = Object.keys(filtered).map((k) => `${k} = ?`).join(', ')
  await execute(`UPDATE subjects SET ${fields} WHERE id = ? AND user_id = ?`, [...Object.values(filtered), id, session.id])
  revalidatePath('/dashboard/subjects')
  return getSubjectById(id)
}

export async function deleteSubject(id: string) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')
  await execute('DELETE FROM subjects WHERE id = ? AND user_id = ?', [id, session.id])
  revalidatePath('/dashboard/subjects')
}

// =============================================
// TOPICS
// =============================================

export async function getTopicsBySubject(subjectId: string) {
  const session = await getSession()
  if (!session) return []
  return query<Topic>(
    'SELECT * FROM topics WHERE subject_id = ? AND user_id = ? ORDER BY order_index ASC',
    [subjectId, session.id]
  )
}

export async function createTopic(topic: {
  subject_id: string; name: string; description?: string
  difficulty?: 'easy' | 'medium' | 'hard'; estimated_hours?: number; order_index?: number
}) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const id = generateId()
  await execute(
    `INSERT INTO topics (id, user_id, subject_id, name, description, difficulty, estimated_hours, order_index)
     VALUES (?,?,?,?,?,?,?,?)`,
    [id, session.id, topic.subject_id, topic.name,
     topic.description || null, topic.difficulty || 'medium',
     topic.estimated_hours || 2, topic.order_index || 0]
  )
  revalidatePath('/dashboard/subjects')
  return queryOne<Topic>('SELECT * FROM topics WHERE id = ?', [id])
}

export async function updateTopic(id: string, updates: Partial<Topic>) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const allowed = ['name', 'description', 'difficulty', 'estimated_hours', 'actual_hours', 'status', 'order_index']
  const filtered = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)))
  if (!Object.keys(filtered).length) return

  const fields = Object.keys(filtered).map((k) => `${k} = ?`).join(', ')
  await execute(`UPDATE topics SET ${fields} WHERE id = ? AND user_id = ?`, [...Object.values(filtered), id, session.id])
  revalidatePath('/dashboard/subjects')
  return queryOne<Topic>('SELECT * FROM topics WHERE id = ?', [id])
}

export async function toggleTopicCompletion(topicId: string, subjectId: string, estimatedHours?: number) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const topic = await queryOne<{ status: string; estimated_hours: number; name: string }>(
    'SELECT status, estimated_hours, name FROM topics WHERE id = ? AND user_id = ?',
    [topicId, session.id]
  )

  const newStatus = topic?.status === 'completed' ? 'pending' : 'completed'
  const studyMinutes = (estimatedHours || topic?.estimated_hours || 1) * 60

  await execute('UPDATE topics SET status = ? WHERE id = ? AND user_id = ?', [newStatus, topicId, session.id])

  if (newStatus === 'completed') {
    await execute(
      "UPDATE study_tasks SET status = 'completed', completed_at = NOW() WHERE topic_id = ? AND user_id = ? AND status = 'pending'",
      [topicId, session.id]
    )
    await execute(
      `INSERT INTO progress_logs (id, user_id, subject_id, topic_id, activity_type, study_duration_minutes, logged_date, logged_at)
       VALUES (?,?,?,?,'topic_completed',?,CURDATE(),NOW())`,
      [generateId(), session.id, subjectId, topicId, studyMinutes]
    )
  } else {
    await execute(
      "UPDATE study_tasks SET status = 'pending', completed_at = NULL WHERE topic_id = ? AND user_id = ? AND status = 'completed'",
      [topicId, session.id]
    )
  }

  // Recalculate subject progress
  const allTopics = await query<{ status: string }>(
    'SELECT status FROM topics WHERE subject_id = ? AND user_id = ?',
    [subjectId, session.id]
  )
  const totalTopics = allTopics.length
  const completedTopics = allTopics.filter((t) => t.status === 'completed').length
  const progressPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0

  await execute(
    'UPDATE subjects SET total_topics=?, completed_topics=?, progress_percentage=? WHERE id=? AND user_id=?',
    [totalTopics, completedTopics, progressPercentage, subjectId, session.id]
  )

  revalidatePath('/dashboard/subjects')
  revalidatePath('/dashboard/schedule')
  revalidatePath('/dashboard/progress')
  revalidatePath('/dashboard/analytics')
  revalidatePath('/dashboard')

  return { newStatus, progressPercentage, completedTopics, totalTopics }
}

export async function deleteTopic(id: string) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')
  await execute('DELETE FROM topics WHERE id = ? AND user_id = ?', [id, session.id])
  revalidatePath('/dashboard/subjects')
}

// =============================================
// STUDY TASKS
// =============================================

export async function getTasksByDate(date: string) {
  const session = await getSession()
  if (!session) return []

  const tasks = await query<any>(
    `SELECT st.*, 
       s.id as subject_id_ref, s.name as subject_name, s.color as subject_color,
       t.id as topic_id_ref, t.name as topic_name
     FROM study_tasks st
     LEFT JOIN subjects s ON st.subject_id = s.id
     LEFT JOIN topics t ON st.topic_id = t.id
     WHERE st.user_id = ? AND st.scheduled_date = ?
     ORDER BY st.start_time ASC`,
    [session.id, date]
  )

  return tasks.map((r: any) => ({
    ...r,
    subject: r.subject_name ? { id: r.subject_id_ref, name: r.subject_name, color: r.subject_color } : null,
    topic: r.topic_name ? { id: r.topic_id_ref, name: r.topic_name } : null,
  })) as StudyTask[]
}

export async function getUpcomingTasks(limit = 5) {
  const session = await getSession()
  if (!session) return []

  const today = new Date().toISOString().split('T')[0]
  const tasks = await query<any>(
    `SELECT st.*, s.name as subject_name, s.color as subject_color
     FROM study_tasks st
     LEFT JOIN subjects s ON st.subject_id = s.id
     WHERE st.user_id = ? AND st.scheduled_date >= ? AND st.status != 'completed'
     ORDER BY st.scheduled_date ASC, st.start_time ASC
     LIMIT ?`,
    [session.id, today, limit]
  )

  return tasks.map((r: any) => ({
    ...r,
    subject: r.subject_name ? { name: r.subject_name, color: r.subject_color } : null,
  })) as StudyTask[]
}

export async function createTask(task: {
  title: string; subject_id?: string; topic_id?: string; study_plan_id?: string
  scheduled_date: string; start_time?: string; end_time?: string
  duration_minutes?: number; priority?: 'low' | 'medium' | 'high'
  is_break?: boolean; description?: string
}) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const id = generateId()
  await execute(
    `INSERT INTO study_tasks (id, user_id, title, subject_id, topic_id, study_plan_id,
     scheduled_date, start_time, end_time, duration_minutes, priority, is_break, description)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [id, session.id, task.title, task.subject_id || null, task.topic_id || null,
     task.study_plan_id || null, task.scheduled_date, task.start_time || null,
     task.end_time || null, task.duration_minutes || 45, task.priority || 'medium',
     task.is_break ? 1 : 0, task.description || null]
  )
  revalidatePath('/dashboard/schedule')
  return queryOne<StudyTask>('SELECT * FROM study_tasks WHERE id = ?', [id])
}

export async function updateTask(id: string, updates: Partial<StudyTask>) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const allowed = ['title', 'description', 'scheduled_date', 'start_time', 'end_time',
    'duration_minutes', 'status', 'priority', 'notes', 'completed_at', 'rescheduled_from_date']
  const filtered = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)))
  if (!Object.keys(filtered).length) return

  const fields = Object.keys(filtered).map((k) => `${k} = ?`).join(', ')
  await execute(`UPDATE study_tasks SET ${fields} WHERE id = ? AND user_id = ?`, [...Object.values(filtered), id, session.id])
  revalidatePath('/dashboard/schedule')
  return queryOne<StudyTask>('SELECT * FROM study_tasks WHERE id = ?', [id])
}

export async function completeTask(id: string) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const task = await queryOne<any>(
    'SELECT st.*, s.name as subject_name FROM study_tasks st LEFT JOIN subjects s ON st.subject_id = s.id WHERE st.id = ? AND st.user_id = ?',
    [id, session.id]
  )
  if (!task) throw new Error('Task not found')

  const now = new Date().toISOString().replace('T', ' ').split('.')[0]
  await execute(
    "UPDATE study_tasks SET status='completed', completed_at=NOW() WHERE id=? AND user_id=?",
    [id, session.id]
  )

  await execute(
    `INSERT INTO progress_logs (id, user_id, subject_id, topic_id, activity_type, study_duration_minutes, logged_date, logged_at)
     VALUES (?,?,?,?,'task_completed',?,CURDATE(),NOW())`,
    [generateId(), session.id, task.subject_id || null, task.topic_id || null, task.duration_minutes || 30]
  )

  if (task.topic_id) {
    await execute("UPDATE topics SET status='completed' WHERE id=? AND user_id=?", [task.topic_id, session.id])
    if (task.subject_id) {
      const allTopics = await query<{ status: string }>(
        'SELECT status FROM topics WHERE subject_id=? AND user_id=?',
        [task.subject_id, session.id]
      )
      const totalTopics = allTopics.length
      const completedTopics = allTopics.filter((t) => t.status === 'completed').length
      const progressPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0
      await execute(
        'UPDATE subjects SET total_topics=?, completed_topics=?, progress_percentage=? WHERE id=? AND user_id=?',
        [totalTopics, completedTopics, progressPercentage, task.subject_id, session.id]
      )
    }
  }

  revalidatePath('/dashboard/schedule')
  revalidatePath('/dashboard/subjects')
  revalidatePath('/dashboard/progress')
  revalidatePath('/dashboard/analytics')
  revalidatePath('/dashboard')
  return queryOne<StudyTask>('SELECT * FROM study_tasks WHERE id = ?', [id])
}

export async function deleteTask(id: string) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')
  await execute('DELETE FROM study_tasks WHERE id = ? AND user_id = ?', [id, session.id])
  revalidatePath('/dashboard/schedule')
}

export async function skipTask(id: string) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const task = await queryOne<{ subject_id: string; topic_id: string; scheduled_date: string }>(
    'SELECT subject_id, topic_id, scheduled_date FROM study_tasks WHERE id=? AND user_id=?',
    [id, session.id]
  )
  if (!task) throw new Error('Task not found')

  // Find next best date in 7 days
  let bestDate = ''
  let lowestCount = Infinity

  for (let i = 1; i <= 7; i++) {
    const d = new Date(task.scheduled_date)
    d.setDate(d.getDate() + i)
    const dateStr = d.toISOString().split('T')[0]
    const [{ cnt }] = await query<{ cnt: number }>(
      "SELECT COUNT(*) as cnt FROM study_tasks WHERE user_id=? AND scheduled_date=? AND status='pending'",
      [session.id, dateStr]
    )
    if (cnt < lowestCount) {
      lowestCount = cnt
      bestDate = dateStr
    }
  }

  await execute(
    "UPDATE study_tasks SET status='rescheduled', scheduled_date=?, rescheduled_from_date=? WHERE id=? AND user_id=?",
    [bestDate, task.scheduled_date, id, session.id]
  )

  revalidatePath('/dashboard/schedule')
  return { rescheduledTo: bestDate, rescheduledFrom: task.scheduled_date }
}

export async function loadNextDayTasks() {
  const session = await getSession()
  if (!session) return []

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = tomorrow.toISOString().split('T')[0]

  return query<any>(
    `SELECT st.*, s.name as subjects_name FROM study_tasks st
     LEFT JOIN subjects s ON st.subject_id = s.id
     WHERE st.user_id=? AND st.scheduled_date=? AND st.status='pending'
     ORDER BY st.start_time ASC`,
    [session.id, tomorrowStr]
  )
}

// =============================================
// STUDY PLANS
// =============================================

export async function getStudyPlans() {
  const session = await getSession()
  if (!session) return []

  const plans = await query<any>(
    `SELECT sp.*, s.id as subj_id, s.name as subj_name, s.color as subj_color
     FROM study_plans sp
     LEFT JOIN subjects s ON sp.subject_id = s.id
     WHERE sp.user_id=? ORDER BY sp.created_at DESC`,
    [session.id]
  )
  return plans.map((r: any) => ({
    ...r,
    subject: r.subj_name ? { id: r.subj_id, name: r.subj_name, color: r.subj_color } : null,
  })) as StudyPlan[]
}

export async function getActiveStudyPlan() {
  const session = await getSession()
  if (!session) return null

  const plan = await queryOne<any>(
    `SELECT sp.*, s.id as subj_id, s.name as subj_name, s.color as subj_color
     FROM study_plans sp
     LEFT JOIN subjects s ON sp.subject_id = s.id
     WHERE sp.user_id=? AND sp.status='active'
     ORDER BY sp.created_at DESC LIMIT 1`,
    [session.id]
  )
  if (!plan) return null
  return {
    ...plan,
    subject: plan.subj_name ? { id: plan.subj_id, name: plan.subj_name, color: plan.subj_color } : null,
  } as StudyPlan
}

export async function createStudyPlan(plan: {
  name: string; subject_id?: string; description?: string
  start_date: string; end_date: string; exam_date?: string
  total_hours?: number; ai_generated?: boolean
}) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const id = generateId()
  await execute(
    `INSERT INTO study_plans (id, user_id, name, subject_id, description, start_date, end_date, exam_date, total_hours, ai_generated)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [id, session.id, plan.name, plan.subject_id || null, plan.description || null,
     plan.start_date, plan.end_date, plan.exam_date || null,
     plan.total_hours || 0, plan.ai_generated ? 1 : 0]
  )
  revalidatePath('/dashboard')
  return queryOne<StudyPlan>('SELECT * FROM study_plans WHERE id = ?', [id])
}

// =============================================
// DASHBOARD STATS
// =============================================

export async function getDashboardStats(): Promise<DashboardStats> {
  const session = await getSession()
  const empty = {
    totalSubjects: 0, totalTopics: 0, completedTopics: 0,
    syllabusProgress: 0, studyStreak: 0, daysToNextExam: null, nextExamSubject: null,
  }
  if (!session) return empty

  const subjects = await query<any>(
    "SELECT total_topics, completed_topics, name, exam_date FROM subjects WHERE user_id=? AND is_active=TRUE",
    [session.id]
  )

  const totalSubjects = subjects.length
  let totalTopics = 0; let completedTopics = 0
  subjects.forEach((s: any) => {
    totalTopics += s.total_topics || 0
    completedTopics += s.completed_topics || 0
  })
  const syllabusProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0

  const today = new Date().toISOString().split('T')[0]
  const nextExam = await queryOne<{ name: string; exam_date: string }>(
    "SELECT name, exam_date FROM subjects WHERE user_id=? AND is_active=TRUE AND exam_date >= ? ORDER BY exam_date ASC LIMIT 1",
    [session.id, today]
  )

  let daysToNextExam: number | null = null
  let nextExamSubject: string | null = null
  if (nextExam?.exam_date) {
    daysToNextExam = Math.ceil((new Date(nextExam.exam_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    nextExamSubject = nextExam.name
  }

  // Study streak
  const logs = await query<{ logged_date: string }>(
    'SELECT DISTINCT DATE(logged_date) as logged_date FROM progress_logs WHERE user_id=? ORDER BY logged_date DESC LIMIT 30',
    [session.id]
  )
  let studyStreak = 0
  const dates = logs.map((l) => (typeof l.logged_date === 'object' ? (l.logged_date as Date).toISOString().split('T')[0] : l.logged_date))
  for (let i = 0; i < dates.length; i++) {
    const expected = new Date()
    expected.setDate(expected.getDate() - i)
    const expectedStr = expected.toISOString().split('T')[0]
    if (dates.includes(expectedStr)) studyStreak++
    else break
  }

  return { totalSubjects, totalTopics, completedTopics, syllabusProgress, studyStreak, daysToNextExam, nextExamSubject }
}

// =============================================
// LOGOUT
// =============================================

export async function signOut() {
  await clearSession()
  revalidatePath('/')
}

// =============================================
// ACTIVITY & ANALYTICS
// =============================================

export async function getRecentActivity(limit = 10) {
  const session = await getSession()
  if (!session) return []

  return query<any>(
    `SELECT pl.*, s.name as subject_name, t.name as topic_name
     FROM progress_logs pl
     LEFT JOIN subjects s ON pl.subject_id = s.id
     LEFT JOIN topics t ON pl.topic_id = t.id
     WHERE pl.user_id=?
     ORDER BY pl.logged_at DESC LIMIT ?`,
    [session.id, limit]
  )
}

export async function getProgressStats() {
  const session = await getSession()
  const empty = { totalStudyHours: 0, topicsCompleted: 0, totalTopics: 0, avgDailyTime: 0, monthlyChange: 0 }
  if (!session) return empty

  const startOfMonth = new Date(); startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0)
  const startOfLastMonth = new Date(startOfMonth); startOfLastMonth.setMonth(startOfLastMonth.getMonth() - 1)
  const last7Days = new Date(); last7Days.setDate(last7Days.getDate() - 7)

  const [monthLog] = await query<{ total: number }>(
    'SELECT COALESCE(SUM(study_duration_minutes),0) as total FROM progress_logs WHERE user_id=? AND logged_at >= ?',
    [session.id, startOfMonth.toISOString()]
  )
  const totalMinutes = monthLog?.total || 0

  const [weekLog] = await query<{ total: number }>(
    'SELECT COALESCE(SUM(study_duration_minutes),0) as total FROM progress_logs WHERE user_id=? AND logged_at >= ?',
    [session.id, last7Days.toISOString()]
  )
  const weekMinutes = weekLog?.total || 0

  const subjects = await query<{ total_topics: number; completed_topics: number }>(
    "SELECT total_topics, completed_topics FROM subjects WHERE user_id=? AND is_active=TRUE",
    [session.id]
  )
  let totalTopics = 0; let topicsCompleted = 0
  subjects.forEach((s) => { totalTopics += s.total_topics || 0; topicsCompleted += s.completed_topics || 0 })

  const [lastMonthLog] = await query<{ total: number }>(
    'SELECT COALESCE(SUM(study_duration_minutes),0) as total FROM progress_logs WHERE user_id=? AND logged_at >= ? AND logged_at < ?',
    [session.id, startOfLastMonth.toISOString(), startOfMonth.toISOString()]
  )
  const lastMonthMinutes = lastMonthLog?.total || 0
  const monthlyChange = lastMonthMinutes > 0
    ? Math.round(((totalMinutes - lastMonthMinutes) / lastMonthMinutes) * 100)
    : (totalMinutes > 0 ? 100 : 0)

  return {
    totalStudyHours: Math.round(totalMinutes / 60 * 10) / 10,
    topicsCompleted,
    totalTopics,
    avgDailyTime: Math.round(weekMinutes / 7),
    monthlyChange,
  }
}

export async function getSubjectProgress() {
  const session = await getSession()
  if (!session) return []

  const subjects = await query<{ name: string; progress_percentage: number; color: string }>(
    "SELECT name, progress_percentage, color FROM subjects WHERE user_id=? AND is_active=TRUE ORDER BY name ASC",
    [session.id]
  )
  return subjects.map((s) => ({ subject: s.name, progress: s.progress_percentage || 0, color: s.color }))
}

export async function getStudyHoursData() {
  const session = await getSession()
  if (!session) return []

  const last30 = new Date(); last30.setDate(last30.getDate() - 30)
  const logs = await query<{ logged_date: string | Date; study_duration_minutes: number }>(
    'SELECT logged_date, SUM(study_duration_minutes) as study_duration_minutes FROM progress_logs WHERE user_id=? AND logged_date >= ? GROUP BY logged_date ORDER BY logged_date ASC',
    [session.id, last30.toISOString().split('T')[0]]
  )

  return logs.map((l) => {
    const dateStr = typeof l.logged_date === 'object' ? (l.logged_date as Date).toISOString().split('T')[0] : l.logged_date
    return {
      date: new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      hours: Math.round((l.study_duration_minutes || 0) / 60 * 10) / 10,
    }
  })
}

export async function getTimePerSubject() {
  const session = await getSession()
  if (!session) return []

  const rows = await query<{ name: string; total_minutes: number }>(
    `SELECT s.name, COALESCE(SUM(pl.study_duration_minutes),0) as total_minutes
     FROM subjects s
     LEFT JOIN progress_logs pl ON pl.subject_id = s.id AND pl.user_id = s.user_id
     WHERE s.user_id=? AND s.is_active=TRUE
     GROUP BY s.id, s.name`,
    [session.id]
  )
  return rows.map((r) => ({ name: r.name, value: r.total_minutes || 0 }))
}

export async function getActivityHeatmapData() {
  const session = await getSession()
  if (!session) return []

  const last84 = new Date(); last84.setDate(last84.getDate() - 84)
  const logs = await query<{ logged_date: string | Date; total: number }>(
    'SELECT logged_date, SUM(study_duration_minutes) as total FROM progress_logs WHERE user_id=? AND logged_date >= ? GROUP BY logged_date',
    [session.id, last84.toISOString().split('T')[0]]
  )
  const byDate: Record<string, number> = {}
  logs.forEach((l) => {
    const d = typeof l.logged_date === 'object' ? (l.logged_date as Date).toISOString().split('T')[0] : l.logged_date
    byDate[d] = l.total
  })

  const data = []
  for (let i = 83; i >= 0; i--) {
    const date = new Date(); date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
    const minutes = byDate[dateStr] || 0
    let activity = 0
    if (minutes > 0) activity = 1
    if (minutes >= 30) activity = 2
    if (minutes >= 60) activity = 3
    if (minutes >= 120) activity = 4
    if (minutes >= 180) activity = 5
    data.push({ date: dateStr, dayName, activity })
  }
  return data
}

export async function getWeeklySchedule() {
  const session = await getSession()
  if (!session) return []

  const today = new Date()
  const monday = new Date(today); monday.setDate(today.getDate() - today.getDay() + 1)
  const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6)

  const tasks = await query<any>(
    `SELECT st.*, s.name as subj_name, s.color as subj_color
     FROM study_tasks st
     LEFT JOIN subjects s ON st.subject_id = s.id
     WHERE st.user_id=? AND st.scheduled_date >= ? AND st.scheduled_date <= ?
     ORDER BY st.scheduled_date ASC, st.start_time ASC`,
    [session.id, monday.toISOString().split('T')[0], sunday.toISOString().split('T')[0]]
  )

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return tasks.map((t: any) => {
    const d = new Date(t.scheduled_date)
    return {
      id: t.id, title: t.title,
      subject: t.subj_name || 'General',
      time: t.start_time?.slice(0, 5) || '09:00',
      duration: t.duration_minutes || 60,
      day: dayNames[d.getDay()],
      color: t.subj_color || '#4F46E5',
    }
  })
}

// =============================================
// GENERATE STUDY SCHEDULE
// =============================================

export async function generateStudySchedule() {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const preferences = await queryOne<any>(
    'SELECT session_length, break_interval, preferred_time_slots FROM student_preferences WHERE user_id=?',
    [session.id]
  )

  const sessionLength = preferences?.session_length || 45
  const breakInterval = preferences?.break_interval || 15
  let preferredSlots = ['09:00', '11:00', '14:00', '16:00']
  if (preferences?.preferred_time_slots) {
    try { preferredSlots = JSON.parse(preferences.preferred_time_slots) } catch {}
  }

  const subjects = await query<any>(
    "SELECT id, name, exam_date, priority FROM subjects WHERE user_id=? AND is_active=TRUE ORDER BY exam_date ASC",
    [session.id]
  )
  if (!subjects.length) throw new Error('No subjects found. Please add subjects first.')

  const topics = await query<any>(
    "SELECT id, name, subject_id, estimated_hours, difficulty, status FROM topics WHERE user_id=? AND status='pending' ORDER BY order_index ASC",
    [session.id]
  )
  if (!topics.length) throw new Error('No pending topics found. All topics may be completed.')

  const todayStr = new Date().toISOString().split('T')[0]
  await execute(
    "DELETE FROM study_tasks WHERE user_id=? AND status='pending' AND scheduled_date >= ?",
    [session.id, todayStr]
  )

  const today = new Date()
  const subjectTopics = new Map<string, any[]>()
  const subjectInfo = new Map<string, { daysToExam: number; name: string; priority: number }>()

  subjects.forEach((s: any) => {
    subjectTopics.set(s.id, [])
    const daysToExam = s.exam_date
      ? Math.max(1, Math.ceil((new Date(s.exam_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)))
      : 30
    subjectInfo.set(s.id, { daysToExam, name: s.name, priority: s.priority || 3 })
  })

  topics.forEach((t: any) => {
    const list = subjectTopics.get(t.subject_id)
    if (list) list.push(t)
  })

  const subjectSchedule = new Map<string, { topicsPerDay: number; topicQueue: any[] }>()
  subjectTopics.forEach((topicList, subjectId) => {
    const info = subjectInfo.get(subjectId)
    if (!info || topicList.length === 0) return
    const topicsPerDay = Math.max(1, Math.ceil(topicList.length / info.daysToExam))
    subjectSchedule.set(subjectId, { topicsPerDay, topicQueue: [...topicList] })
  })

  const tasksToInsert: any[] = []
  const maxDays = Math.min(30, ...Array.from(subjectInfo.values()).map((s) => s.daysToExam))

  for (let day = 0; day < maxDays; day++) {
    const date = new Date(); date.setDate(date.getDate() + day)
    const dateStr = date.toISOString().split('T')[0]
    const isWeekend = date.getDay() === 0 || date.getDay() === 6
    const slotsForDay = isWeekend ? preferredSlots.slice(0, Math.ceil(preferredSlots.length / 2)) : preferredSlots

    let slotIndex = 0
    const sortedSubjects = Array.from(subjectSchedule.entries())
      .sort((a, b) => (subjectInfo.get(a[0])?.daysToExam || 999) - (subjectInfo.get(b[0])?.daysToExam || 999))

    for (const [subjectId, schedule] of sortedSubjects) {
      if (slotIndex >= slotsForDay.length || schedule.topicQueue.length === 0) continue
      const info = subjectInfo.get(subjectId)
      const tasksToAdd = Math.min(schedule.topicsPerDay, schedule.topicQueue.length, slotsForDay.length - slotIndex)

      for (let i = 0; i < tasksToAdd && slotIndex < slotsForDay.length; i++) {
        const topic = schedule.topicQueue.shift()
        if (!topic) break
        const priorityInt = info?.priority || 3
        const priority = priorityInt >= 4 ? 'high' : priorityInt <= 2 ? 'low' : 'medium'

        tasksToInsert.push([
          generateId(), session.id, subjectId, topic.id, topic.name,
          dateStr, slotsForDay[slotIndex], sessionLength, priority, 'pending', 0,
        ])
        slotIndex++
      }
    }
  }

  if (!tasksToInsert.length) throw new Error('Could not generate tasks.')

  // Batch insert
  for (const t of tasksToInsert) {
    await execute(
      `INSERT INTO study_tasks (id, user_id, subject_id, topic_id, title, scheduled_date, start_time, duration_minutes, priority, status, is_break)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      t
    )
  }

  revalidatePath('/dashboard/schedule')
  revalidatePath('/dashboard')
  return { tasksCreated: tasksToInsert.length }
}

// =============================================
// ADMIN FUNCTIONS
// =============================================

export async function getAdminActivityLog(limit = 20) {
  const users = await query<any>(
    "SELECT id, full_name, email, created_at, updated_at FROM profiles WHERE role='student' ORDER BY created_at DESC LIMIT ?",
    [limit]
  )
  const activities: any[] = []
  users.forEach((u: any) => {
    activities.push({
      id: `signup-${u.id}`, action: 'New Student Signup',
      studentName: u.full_name || 'Unknown', studentEmail: u.email || '',
      timestamp: new Date(u.created_at), status: 'success',
      details: 'Account created successfully',
    })
    if (u.updated_at && new Date(u.updated_at).getTime() > new Date(u.created_at).getTime() + 60000) {
      activities.push({
        id: `activity-${u.id}`, action: 'Student Activity',
        studentName: u.full_name || 'Unknown', studentEmail: u.email || '',
        timestamp: new Date(u.updated_at), status: 'success',
      })
    }
  })
  return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit)
}

export async function getAdminSubscriptions() {
  const profiles = await query<any>(
    "SELECT id, full_name, email, username, created_at FROM profiles WHERE role='student' ORDER BY created_at DESC"
  )
  const subscriptions = await query<any>(
    "SELECT user_id, tier, status, started_at, expires_at FROM subscriptions"
  )
  const subMap = new Map<string, any>()
  subscriptions.forEach((s: any) => subMap.set(s.user_id, s))

  return profiles.map((p: any) => {
    const sub = subMap.get(p.id)
    return {
      id: p.id, studentName: p.full_name || 'Unknown', studentEmail: p.email || '',
      username: p.username || '',
      plan: (sub?.tier === 'pro' && sub?.status === 'active') ? 'pro' : 'free' as 'free' | 'pro',
      status: (sub?.status || 'active') as 'active' | 'expired' | 'cancelled',
      startDate: sub?.started_at ? new Date(sub.started_at) : new Date(p.created_at),
      renewalDate: sub?.expires_at ? new Date(sub.expires_at) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    }
  })
}

export async function getAdminAnnouncements() {
  const rows = await query<any>("SELECT * FROM announcements ORDER BY created_at DESC")
  return rows.map((a: any) => ({
    id: a.id, title: a.title,
    message: a.content,
    recipients: a.target_audience === 'all' ? 'All Students' : a.target_audience,
    sentAt: new Date(a.created_at), status: 'sent' as const,
    readCount: 0, totalRecipients: 0,
  }))
}

export async function createAnnouncement(title: string, message: string, recipients: string) {
  const session = await getSession()
  if (!session) throw new Error('Not authenticated')

  const [{ cnt: totalRecipients }] = await query<{ cnt: number }>(
    "SELECT COUNT(*) as cnt FROM profiles WHERE role='student'"
  )
  const id = generateId()
  await execute(
    `INSERT INTO announcements (id, admin_id, title, content, target_audience, is_active, published_at)
     VALUES (?,?,?,?,?,TRUE,NOW())`,
    [id, session.id, title, message, recipients === 'all' ? 'all' : 'pro_users']
  )
  revalidatePath('/admin/announcements')
}

export async function getSupportQueries() {
  const rows = await query<any>(
    `SELECT st.*, p.full_name, p.email FROM support_tickets st
     LEFT JOIN profiles p ON st.user_id = p.id ORDER BY st.created_at DESC`
  )
  return rows.map((q: any) => ({
    id: q.id, studentName: q.full_name || 'Unknown', studentEmail: q.email || '',
    subject: q.subject, message: q.message,
    createdAt: new Date(q.created_at),
    status: (q.status || 'open') as 'open' | 'in_progress' | 'resolved',
    priority: (q.priority || 'medium') as 'low' | 'medium' | 'high',
  }))
}

export async function getAdminStats() {
  const [{ cnt: totalStudents }] = await query<{ cnt: number }>("SELECT COUNT(*) as cnt FROM profiles WHERE role='student'")
  const [{ cnt: proSubscribers }] = await query<{ cnt: number }>("SELECT COUNT(*) as cnt FROM subscriptions WHERE tier='pro' AND status='active'")
  const yesterday = new Date(Date.now() - 86400000).toISOString()
  const [{ cnt: activeToday }] = await query<{ cnt: number }>(
    "SELECT COUNT(*) as cnt FROM profiles WHERE role='student' AND updated_at >= ?", [yesterday]
  )
  const startOfMonth = new Date(); startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0)
  const [{ cnt: newThisMonth }] = await query<{ cnt: number }>(
    "SELECT COUNT(*) as cnt FROM profiles WHERE role='student' AND created_at >= ?", [startOfMonth.toISOString()]
  )
  return { totalStudents: totalStudents || 0, proSubscribers: proSubscribers || 0, activeToday: activeToday || 0, newThisMonth: newThisMonth || 0 }
}

export async function getAIMetrics(limit = 20) {
  const logs = await query<any>(
    'SELECT * FROM ai_generation_logs ORDER BY created_at DESC LIMIT ?', [limit]
  )
  if (logs.length > 0) {
    const userIds = [...new Set(logs.map((l: any) => l.user_id))]
    const profiles = await query<any>(`SELECT id, full_name FROM profiles WHERE id IN (${userIds.map(() => '?').join(',')})`, userIds)
    const pMap = new Map(profiles.map((p: any) => [p.id, p.full_name || 'Unknown']))
    return logs.map((l: any) => ({
      id: l.id, studentName: pMap.get(l.user_id) || 'Unknown',
      subject: l.generation_type || 'Study Plan',
      createdAt: new Date(l.created_at),
      generationTime: l.processing_time_ms ? l.processing_time_ms / 1000 : 1.5,
      status: (l.status || 'success') as 'success' | 'failed',
    }))
  }
  const plans = await query<any>('SELECT id, created_at, user_id FROM study_plans ORDER BY created_at DESC LIMIT ?', [limit])
  if (!plans.length) return []
  const userIds = [...new Set(plans.map((p: any) => p.user_id))]
  const profiles = await query<any>(`SELECT id, full_name FROM profiles WHERE id IN (${userIds.map(() => '?').join(',')})`, userIds)
  const pMap = new Map(profiles.map((p: any) => [p.id, p.full_name || 'Unknown']))
  return plans.map((p: any) => ({
    id: p.id, studentName: pMap.get(p.user_id) || 'Unknown',
    subject: 'Study Plan Generation', createdAt: new Date(p.created_at),
    generationTime: 1.5, status: 'success' as const,
  }))
}

export async function getAdminStudents() {
  const students = await query<any>(
    "SELECT id, email, full_name, created_at, role FROM profiles WHERE role='student' ORDER BY created_at DESC"
  )
  const subscriptions = await query<any>("SELECT user_id, tier, status FROM subscriptions")
  const subMap = new Map<string, any>()
  subscriptions.forEach((s: any) => subMap.set(s.user_id, s))
  return students.map((s: any) => {
    const sub = subMap.get(s.id)
    return {
      id: s.id, name: s.full_name || 'Unknown', email: s.email || '',
      joinDate: new Date(s.created_at),
      plan: (sub?.tier === 'pro' && sub?.status === 'active') ? 'pro' : 'free' as 'free' | 'pro',
      status: 'active' as const,
    }
  })
}

export async function updateUserSubscription(userId: string, tier: 'free' | 'pro') {
  const session = await getSession()
  if (!session || session.role !== 'admin') throw new Error('Unauthorized')

  const existing = await queryOne<{ id: string }>(
    'SELECT id FROM subscriptions WHERE user_id = ?',
    [userId]
  )
  const amount = tier === 'pro' ? 19900 : 0

  if (existing) {
    await execute(
      'UPDATE subscriptions SET tier=?, status=?, amount=? WHERE user_id=?',
      [tier, 'active', amount, userId]
    )
  } else {
    await execute(
      'INSERT INTO subscriptions (id, user_id, tier, status, amount) VALUES (?,?,?,?,?)',
      [generateId(), userId, tier, 'active', amount]
    )
  }

  revalidatePath('/admin/users')
  revalidatePath('/admin/subscriptions')
}

export async function getAdminDashboardStats() {
  return getAdminStats()
}

// Helper
function addMinutesToTime(time: string, minutes: number): string {
  const [hours, mins] = time.split(':').map(Number)
  const totalMins = hours * 60 + mins + minutes
  return `${Math.floor(totalMins / 60) % 24}`.padStart(2, '0') + ':' + `${totalMins % 60}`.padStart(2, '0')
}
