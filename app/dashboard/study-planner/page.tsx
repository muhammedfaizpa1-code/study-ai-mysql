'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { SyllabusTabs } from '@/components/study-planner/syllabus-tabs'
import { useStudyPlanner } from '@/components/study-planner/study-planner-context'
import { Topic, Subject, SUBJECT_COLORS } from '@/lib/study-plan-types'
import { v4 as uuidv4 } from 'crypto'

export default function StudyPlannerPage() {
  const router = useRouter()
  const { state, setSubjects, setCurrentStep } = useStudyPlanner()
  const [step, setStep] = useState(1)

  const handleTopicsAdded = (topics: Topic[], subjectName: string) => {
    const subject: Subject = {
      id: uuidv4(),
      name: subjectName,
      color: SUBJECT_COLORS[state.subjects.length % SUBJECT_COLORS.length],
      examDate: '',
      dailyStudyHours: 4,
      sessionLength: 60,
      breakInterval: { work: 25, break: 5 },
      priority: state.subjects.length + 1,
      topics: topics.map((t) => ({ ...t, subjectName })),
    }

    setSubjects([...state.subjects, subject])
    setCurrentStep(2)
    router.push('/dashboard/study-planner/preferences')
  }

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
          1
        </div>
        <span className="text-sm font-medium">Upload Syllabus</span>
        <div className="flex-1 h-0.5 bg-border mx-4" />
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-border text-muted-foreground font-semibold">
          2
        </div>
        <span className="text-sm text-muted-foreground">Setup Preferences</span>
      </div>

      {/* Main Content */}
      <Card className="p-8">
        <SyllabusTabs onSubjectsExtracted={() => {}} onTopicsAdded={handleTopicsAdded} />
      </Card>
    </div>
  )
}
