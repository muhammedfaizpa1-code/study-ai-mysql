import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import { execute, query, generateId } from '@/lib/mysql/db'

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const data = await request.json()
    const { step1, step2, step3 } = data

    if (step1) {
      const dailyStudyHours = Math.round((step1.preferredTimeSlots.length * step1.focusDuration) / 60)
      const slotsJson = JSON.stringify(step1.preferredTimeSlots)

      // Check if preferences record exists
      const existing = await query('SELECT id FROM student_preferences WHERE user_id = ?', [session.id])
      if (existing.length > 0) {
        await execute(
          `UPDATE student_preferences SET session_length=?, break_interval=?, study_start_time=?,
           study_end_time=?, preferred_time_slots=?, daily_study_hours=?, onboarding_completed=TRUE
           WHERE user_id=?`,
          [step1.focusDuration, step1.breakInterval, step1.studyHoursStart,
           step1.studyHoursEnd, slotsJson, dailyStudyHours, session.id]
        )
      } else {
        await execute(
          `INSERT INTO student_preferences (id, user_id, session_length, break_interval, study_start_time,
           study_end_time, preferred_time_slots, daily_study_hours, onboarding_completed)
           VALUES (?,?,?,?,?,?,?,?,TRUE)`,
          [generateId(), session.id, step1.focusDuration, step1.breakInterval,
           step1.studyHoursStart, step1.studyHoursEnd, slotsJson, dailyStudyHours]
        )
      }
    }

    let subjectId: string | null = null
    if (step2) {
      const priorityMap: Record<string, number> = { low: 1, medium: 3, high: 5 }
      const priorityInt = priorityMap[step2.priority] || 3
      subjectId = generateId()
      await execute(
        `INSERT INTO subjects (id, user_id, name, priority, exam_date, is_active)
         VALUES (?,?,?,?,?,TRUE)`,
        [subjectId, session.id, step2.subjectName, priorityInt, step2.examDate || null]
      )
    }

    if (subjectId && step3?.syllabusTopics) {
      const topicLines = step3.syllabusTopics.split('\n').map((t: string) => t.trim()).filter((t: string) => t.length > 0)
      if (topicLines.length > 0) {
        for (let i = 0; i < topicLines.length; i++) {
          await execute(
            `INSERT INTO topics (id, user_id, subject_id, name, order_index, status, estimated_hours)
             VALUES (?,?,?,?,?,?,?)`,
            [generateId(), session.id, subjectId, topicLines[i], i, 'pending', 1]
          )
        }
        await execute(
          'UPDATE subjects SET total_topics=? WHERE id=?',
          [topicLines.length, subjectId]
        )
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[onboarding]', err)
    return NextResponse.json({ error: 'Failed to save onboarding data' }, { status: 500 })
  }
}
