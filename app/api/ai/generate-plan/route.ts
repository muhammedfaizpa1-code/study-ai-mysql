import { generateText, Output } from 'ai'
import { z } from 'zod'

const studyPlanSchema = z.object({
  weeklySchedule: z.array(
    z.object({
      week: z.number(),
      focus: z.array(z.string()).describe('Topics to focus on this week'),
      dailyTasks: z.array(z.string()).describe('Specific daily learning objectives'),
    })
  ),
  recommendations: z.array(z.string()).describe('Study tips and strategies'),
})

export async function POST(req: Request) {
  try {
    const { subjects }: { 
      subjects: Array<{
        name: string
        topics: string[]
        examDate: string
        dailyStudyHours?: number
      }> 
    } = await req.json()
    
    if (!subjects || subjects.length === 0) {
      return Response.json({ 
        schedule: [],
        recommendations: getDefaultRecommendations(),
      })
    }

    const { output } = await generateText({
      model: 'openai/gpt-4o-mini',
      output: Output.object({
        schema: studyPlanSchema,
      }),
      messages: [
        {
          role: 'system',
          content: 'You are an expert study planner. Create a structured, realistic study schedule for students based on their subjects, topics, and exam dates.',
        },
        {
          role: 'user',
          content: `Create a study plan for these subjects:\n${subjects.map((s) => `- ${s.name}: ${s.topics.join(', ')}, Exam: ${s.examDate}`).join('\n')}`,
        },
      ],
    })

    return Response.json({
      schedule: output?.weeklySchedule || [],
      recommendations: output?.recommendations || getDefaultRecommendations(),
    })
  } catch (error) {
    console.error('[v0] Error generating study plan with AI:', error)
    return Response.json({
      schedule: [],
      recommendations: getDefaultRecommendations(),
    })
  }
}

function getDefaultRecommendations() {
  return [
    'Review topics daily for better retention',
    'Take breaks every 25 minutes (Pomodoro technique)',
    'Practice past papers regularly',
  ]
}
