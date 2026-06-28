import { Subject, StudyPlan, StudySession, Topic, SUBJECT_COLORS } from './study-plan-types'
import { v4 as uuidv4 } from 'crypto'

// Mock data generation
export function generateMockStudyPlan(subjects: Subject[]): StudyPlan {
  const startDate = new Date()
  const endDate = new Date(subjects[0]?.examDate || Date.now())
  const daysUntilExam = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

  const sessions: StudySession[] = []
  let currentDate = new Date(startDate)
  const sessionTypes: Array<'New Topic' | 'Revision' | 'Practice' | 'Mock Test'> = [
    'New Topic',
    'Revision',
    'Practice',
  ]

  for (let i = 0; i < daysUntilExam; i++) {
    if (currentDate.getDay() !== 0) {
      // Skip Sundays
      subjects.forEach((subject) => {
        const topicCount = Math.min(subject.topics.length, 2)
        const selectedTopics = subject.topics
          .slice(0, topicCount)
          .map((t) => t.name)

        sessions.push({
          date: currentDate.toISOString().split('T')[0],
          subject: subject.name,
          topics: selectedTopics,
          duration: subject.sessionLength,
          type: sessionTypes[i % sessionTypes.length],
        })
      })
    }

    currentDate.setDate(currentDate.getDate() + 1)
  }

  const totalHours = sessions.reduce((sum, s) => sum + s.duration, 0)

  return {
    id: uuidv4(),
    subjects,
    sessions,
    totalHours,
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
    examReadiness: Math.min(85 + Math.random() * 15, 100),
  }
}

export function generateMockTopicsFromPDF(): Topic[] {
  const mockTopics = [
    { name: 'Introduction to Concepts', difficulty: 'Easy' as const, hours: 4 },
    { name: 'Advanced Methods', difficulty: 'Hard' as const, hours: 8 },
    { name: 'Problem Solving', difficulty: 'Medium' as const, hours: 6 },
    { name: 'Case Studies', difficulty: 'Medium' as const, hours: 5 },
    { name: 'Final Review', difficulty: 'Easy' as const, hours: 3 },
  ]

  return mockTopics.map((topic) => ({
    id: uuidv4(),
    name: topic.name,
    difficulty: topic.difficulty,
    estimatedHours: topic.hours,
    subjectName: '',
  }))
}

export function extractTopicsFromPDF(content: string): Topic[] {
  // Mock extraction - in real app, this would use an API
  return generateMockTopicsFromPDF()
}
