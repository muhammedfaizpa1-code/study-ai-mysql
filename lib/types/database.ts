// Database types matching Supabase schema
export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: 'student' | 'admin'
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  user_id: string
  tier: 'free' | 'pro'
  billing_cycle: 'monthly' | 'yearly' | null
  status: 'active' | 'cancelled' | 'expired'
  amount: number
  currency: string
  razorpay_subscription_id: string | null
  razorpay_payment_id: string | null
  started_at: string
  expires_at: string | null
  created_at: string
  updated_at: string
}

export interface StudentPreferences {
  id: string
  user_id: string
  daily_study_hours: number
  session_length: number
  break_interval: number
  preferred_time: 'morning' | 'afternoon' | 'evening' | 'night'
  difficulty_preference: 'easy_first' | 'hard_first' | 'balanced'
  notifications_enabled: boolean
  email_reminders: boolean
  created_at: string
  updated_at: string
}

export interface Subject {
  id: string
  user_id: string
  name: string
  color: string
  priority: number
  exam_date: string | null
  total_topics: number
  completed_topics: number
  progress_percentage: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Topic {
  id: string
  subject_id: string
  user_id: string
  name: string
  description: string | null
  difficulty: 'easy' | 'medium' | 'hard'
  estimated_hours: number
  actual_hours: number
  status: 'pending' | 'in_progress' | 'completed' | 'skipped'
  order_index: number
  created_at: string
  updated_at: string
}

export interface StudyPlan {
  id: string
  user_id: string
  subject_id: string | null
  name: string
  description: string | null
  start_date: string
  end_date: string
  exam_date: string | null
  total_hours: number
  completed_hours: number
  readiness_score: number
  status: 'draft' | 'active' | 'paused' | 'completed' | 'archived'
  ai_generated: boolean
  created_at: string
  updated_at: string
}

export interface StudyTask {
  id: string
  user_id: string
  study_plan_id: string | null
  subject_id: string | null
  topic_id: string | null
  title: string
  description: string | null
  scheduled_date: string
  start_time: string | null
  end_time: string | null
  duration_minutes: number
  status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'rescheduled'
  priority: 'low' | 'medium' | 'high'
  is_break: boolean
  completed_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface ProgressLog {
  id: string
  user_id: string
  subject_id: string | null
  topic_id: string | null
  task_id: string | null
  logged_date: string
  hours_studied: number
  topics_completed: number
  tasks_completed: number
  score: number | null
  notes: string | null
  created_at: string
}

export interface Announcement {
  id: string
  admin_id: string
  title: string
  content: string
  target_audience: 'all' | 'free' | 'pro' | 'students' | 'admins'
  is_active: boolean
  published_at: string | null
  expires_at: string | null
  created_at: string
  updated_at: string
}

export interface AIGenerationLog {
  id: string
  user_id: string
  subject_id: string | null
  generation_type: 'study_plan' | 'syllabus_parse' | 'resource_recommendation' | 'reschedule'
  status: 'pending' | 'success' | 'failed'
  input_data: Record<string, unknown> | null
  output_data: Record<string, unknown> | null
  error_message: string | null
  processing_time_ms: number | null
  created_at: string
}

export interface SupportTicket {
  id: string
  user_id: string
  assigned_admin_id: string | null
  subject: string
  message: string
  status: 'open' | 'in_progress' | 'resolved' | 'closed'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  created_at: string
  updated_at: string
  resolved_at: string | null
}

// Extended types with relations
export interface SubjectWithTopics extends Subject {
  topics?: Topic[]
}

export interface StudyTaskWithRelations extends StudyTask {
  subject?: Subject | null
  topic?: Topic | null
}

export interface DashboardStats {
  totalSubjects: number
  totalTopics: number
  completedTopics: number
  syllabusProgress: number
  studyStreak: number
  daysToNextExam: number | null
  nextExamSubject: string | null
}
