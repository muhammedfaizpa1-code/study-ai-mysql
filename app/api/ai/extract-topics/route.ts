import { generateText, Output } from 'ai'
import { z } from 'zod'

const topicsSchema = z.object({
  topics: z.array(
    z.object({
      name: z.string().describe('Topic or chapter name'),
      difficulty: z.enum(['Easy', 'Medium', 'Hard']).describe('Estimated difficulty level'),
      estimatedHours: z.number().min(1).max(20).describe('Estimated study hours needed'),
    })
  ),
})

export async function POST(req: Request) {
  try {
    const { pdfText }: { pdfText: string } = await req.json()
    
    if (!pdfText || pdfText.trim().length === 0) {
      return Response.json({ topics: getDefaultTopics() })
    }

    const { output } = await generateText({
      model: 'openai/gpt-4o-mini',
      output: Output.object({
        schema: topicsSchema,
      }),
      messages: [
        {
          role: 'system',
          content: `You are an expert academic advisor. Analyze the provided syllabus or course material text and extract all main topics, chapters, or learning modules. 
For each topic:
- Use the exact name from the syllabus when possible
- Assess difficulty (Easy for introductory content, Hard for advanced content)
- Estimate realistic study hours needed for a typical student

Return 10-15 well-structured topics that represent the course content.`,
        },
        {
          role: 'user',
          content: `Extract topics from this course syllabus:\n\n${pdfText.substring(0, 4000)}`,
        },
      ],
    })

    return Response.json({ 
      topics: output?.topics && output.topics.length > 0 ? output.topics : getDefaultTopics() 
    })
  } catch (error) {
    console.error('[v0] Error extracting topics with AI:', error)
    return Response.json({ topics: getDefaultTopics() })
  }
}

function getDefaultTopics() {
  return [
    { name: 'Chapter 1: Fundamentals', difficulty: 'Easy', estimatedHours: 3 },
    { name: 'Chapter 2: Core Concepts', difficulty: 'Medium', estimatedHours: 5 },
    { name: 'Chapter 3: Advanced Topics', difficulty: 'Hard', estimatedHours: 8 },
  ]
}
