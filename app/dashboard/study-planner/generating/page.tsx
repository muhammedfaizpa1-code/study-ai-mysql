'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStudyPlanner } from '@/components/study-planner/study-planner-context'
import { generateMockStudyPlan } from '@/lib/study-plan-data'
import { generateStudyPlan } from '@/lib/ai-service'
import { Loader, CheckCircle } from 'lucide-react'

interface GenerationStep {
  title: string
  completed: boolean
  active: boolean
}

export default function GeneratingPage() {
  const router = useRouter()
  const { state, setStudyPlan, setIsGenerating } = useStudyPlanner()
  const [steps, setSteps] = useState<GenerationStep[]>([
    { title: 'Analyzing syllabus...', completed: false, active: true },
    { title: 'Loading exam dates...', completed: false, active: false },
    { title: 'Optimizing schedule...', completed: false, active: false },
    { title: 'Allocating time slots...', completed: false, active: false },
  ])
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    setIsGenerating(true)

    // Simulate step-by-step generation with AI
    const step1 = setTimeout(() => {
      setSteps((prev) => [
        { ...prev[0], completed: true, active: false },
        { ...prev[1], active: true },
      ])
      setProgress(25)
    }, 1000)

    const step2 = setTimeout(() => {
      setSteps((prev) => [
        { ...prev[0], completed: true },
        { ...prev[1], completed: true, active: false },
        { ...prev[2], active: true },
      ])
      setProgress(50)
    }, 2000)

    const step3 = setTimeout(() => {
      setSteps((prev) => [
        { ...prev[0], completed: true },
        { ...prev[1], completed: true },
        { ...prev[2], completed: true, active: false },
        { ...prev[3], active: true },
      ])
      setProgress(75)
    }, 3000)

    const step4 = setTimeout(async () => {
      setSteps((prev) =>
        prev.map((s) => ({ ...s, completed: true, active: false }))
      )
      setProgress(100)

      try {
        // Generate AI-powered study plan
        const plan = generateMockStudyPlan(state.subjects)
        
        // Call AI to generate personalized plan
        if (state.subjects.length > 0) {
          try {
            const aiPlan = await generateStudyPlan(
              state.subjects.map((s) => ({
                name: s.name,
                topics: s.topics.map((t) => t.name),
                examDate: s.examDate,
                dailyStudyHours: s.dailyStudyHours,
              }))
            )
            // Merge AI recommendations into the plan
            if (aiPlan.recommendations) {
              plan.recommendations = aiPlan.recommendations
            }
          } catch (aiError) {
            console.error('[v0] AI plan generation failed, using fallback:', aiError)
          }
        }
        
        setStudyPlan(plan)
        setIsGenerating(false)

        // Navigate to preview after a brief delay
        setTimeout(() => {
          router.push('/dashboard/study-planner/preview')
        }, 1000)
      } catch (error) {
        console.error('[v0] Error generating study plan:', error)
        // Fallback to mock plan
        const plan = generateMockStudyPlan(state.subjects)
        setStudyPlan(plan)
        setIsGenerating(false)
        setTimeout(() => {
          router.push('/dashboard/study-planner/preview')
        }, 1000)
      }
    }, 4500)

    return () => {
      clearTimeout(step1)
      clearTimeout(step2)
      clearTimeout(step3)
      clearTimeout(step4)
    }
  }, [state.subjects, router, setStudyPlan, setIsGenerating])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-12">
      {/* Main Animation */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
            <div
              className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent border-r-transparent animate-spin"
              style={{
                animationDuration: '2s',
              }}
            />
            <Loader className="w-10 h-10 text-primary relative z-10" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Our AI is building your study plan...</h2>
          <p className="text-muted-foreground mt-2">
            Usually takes 5–10 seconds
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="w-full max-w-md space-y-3">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
              step.completed
                ? 'bg-green-50 border border-green-200'
                : step.active
                  ? 'bg-primary/10 border border-primary/30'
                  : 'bg-muted/50 border border-border'
            }`}
          >
            <div className="flex-shrink-0">
              {step.completed ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : step.active ? (
                <Loader className="w-5 h-5 text-primary animate-spin" />
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-border" />
              )}
            </div>
            <span
              className={`text-sm font-medium ${
                step.completed || step.active
                  ? 'text-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              {step.title}
            </span>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-md space-y-2">
        <div className="h-2 bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground text-center">{progress}%</p>
      </div>
    </div>
  )
}
