import { extractTextFromPDF, parseTopicsFromText } from './pdf-service'

interface Topic {
  name: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  estimatedHours: number
}

/**
 * Extracts topics from PDF using local parsing first, with AI as optional enhancement
 * This approach works even without AI Gateway credits
 */
export async function extractTopicsFromPDF(file: File): Promise<Topic[]> {
  let pdfText = ''
  
  try {
    // Extract text from PDF
    pdfText = await extractTextFromPDF(file)
    
    if (!pdfText || pdfText.trim().length === 0) {
      console.warn('[v0] PDF text extraction returned empty')
      return getDefaultTopics()
    }

    console.log('[v0] PDF text extracted, length:', pdfText.length)

    // Use local parsing as primary method (works without AI credits)
    const localTopics = parseTopicsFromText(pdfText)
    
    if (localTopics && localTopics.length > 0) {
      console.log('[v0] Local parsing found topics:', localTopics.length)
      return localTopics
    }

    // Try AI API as enhancement (may fail if no credits)
    try {
      const response = await fetch('/api/ai/extract-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfText: pdfText.slice(0, 8000) }),
      })

      if (response.ok) {
        const { topics } = await response.json()
        if (topics && topics.length > 0) {
          console.log('[v0] AI extraction succeeded with', topics.length, 'topics')
          return topics
        }
      }
    } catch (aiError) {
      console.log('[v0] AI extraction not available, using local results')
    }

    return localTopics.length > 0 ? localTopics : getDefaultTopics()
  } catch (error) {
    console.error('[v0] Error extracting topics from PDF:', error)
    return getDefaultTopics()
  }
}

function getDefaultTopics(): Topic[] {
  return [
    { name: 'Chapter 1: Fundamentals', difficulty: 'Easy', estimatedHours: 3 },
    { name: 'Chapter 2: Core Concepts', difficulty: 'Medium', estimatedHours: 5 },
    { name: 'Chapter 3: Advanced Topics', difficulty: 'Hard', estimatedHours: 8 },
  ]
}

/**
 * Generates a personalized study plan using AI API
 */
export async function generateStudyPlan(
  subjects: Array<{
    name: string
    topics: string[]
    examDate?: string
    dailyStudyHours?: number
  }>
) {
  try {
    // Try AI API for enhanced recommendations
    const response = await fetch('/api/ai/generate-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjects }),
    })

    if (response.ok) {
      const { schedule, recommendations } = await response.json()
      return {
        title: 'Your AI-Generated Study Plan',
        subjects,
        schedule: schedule || [],
        recommendations: recommendations || getDefaultRecommendations(),
        totalStudyHours: subjects.reduce((sum) => sum + 15, 0),
      }
    }
  } catch (error) {
    console.log('[v0] AI plan generation not available, using local fallback')
  }
  
  // Return local study plan
  return {
    title: 'Your Study Plan',
    subjects,
    schedule: subjects.map((subject) => ({
      week: 1,
      focus: subject.topics.slice(0, 3),
      dailyTasks: ['Review core concepts', 'Practice problems', 'Summarize notes'],
    })),
    recommendations: getLocalRecommendations(subjects),
    totalStudyHours: subjects.reduce((sum) => sum + 15, 0),
  }
}

function getDefaultRecommendations() {
  return [
    'Review topics daily for better retention',
    'Take breaks every 25 minutes (Pomodoro technique)',
    'Practice past papers regularly',
  ]
}

function getLocalRecommendations(subjects: Array<{ name: string; topics: string[]; examDate?: string }>) {
  const recommendations: string[] = []
  
  for (const subject of subjects) {
    if (subject.examDate) {
      const daysUntilExam = Math.ceil(
        (new Date(subject.examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      )
      
      if (daysUntilExam > 0 && daysUntilExam < 7) {
        recommendations.push(`Focus intensively on ${subject.name} - exam in ${daysUntilExam} days!`)
      } else if (daysUntilExam > 0 && daysUntilExam < 30) {
        recommendations.push(`Prioritize ${subject.name} - exam coming up in ${daysUntilExam} days.`)
      }
    }
  }

  if (recommendations.length === 0) {
    recommendations.push('Start with foundational topics before moving to advanced ones.')
    recommendations.push('Review completed topics periodically to reinforce learning.')
    recommendations.push('Take breaks every 45-50 minutes for optimal retention.')
  }

  return recommendations
}
