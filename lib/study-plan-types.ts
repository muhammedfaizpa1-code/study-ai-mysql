export interface Topic {
  id: string
  name: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  estimatedHours: number
  subjectName: string
}

export interface Subject {
  id: string
  name: string
  color: string
  examDate: string
  dailyStudyHours: number
  sessionLength: number
  breakInterval: { work: number; break: number }
  priority: number
  topics: Topic[]
}

export interface StudySession {
  date: string
  subject: string
  topics: string[]
  duration: number
  type: 'New Topic' | 'Revision' | 'Practice' | 'Mock Test'
}

export interface StudyPlan {
  id: string
  subjects: Subject[]
  sessions: StudySession[]
  totalHours: number
  startDate: string
  endDate: string
  examReadiness: number
}

export interface StudyPlannerState {
  subjects: Subject[]
  preferences: Partial<Subject>[]
  currentStep: number
  pdfContent: string
  studyPlan: StudyPlan | null
  isGenerating: boolean
}

export const SUBJECT_COLORS = [
  '#4F46E5', // Indigo
  '#7C3AED', // Violet
  '#EC4899', // Pink
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#06B6D4', // Cyan
]
