'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { OnboardingProgress } from '@/components/onboarding/onboarding-progress'
import { Step1Preferences } from '@/components/onboarding/step-1-preferences'
import { Step2Subject } from '@/components/onboarding/step-2-subject'
import { Step3Syllabus } from '@/components/onboarding/step-3-syllabus'
import { Loader } from 'lucide-react'

interface OnboardingData {
  step1?: {
    studyHoursStart: string
    studyHoursEnd: string
    focusDuration: number
    breakInterval: number
    preferredTimeSlots: string[]
  }
  step2?: {
    subjectName: string
    priority: 'low' | 'medium' | 'high'
    examDate: string
  }
  step3?: {
    syllabusTopics?: string
    pdfFile?: string
    skipSyllabus?: boolean
  }
}

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({})
  const [isCompleting, setIsCompleting] = useState(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      const res = await fetch('/api/auth/me')
      const { user } = await res.json()
      if (!user) {
        router.push('/login')
        return
      }
      setIsCheckingAuth(false)
    }
    checkAuth()
  }, [router])

  const handleStep1 = (data: OnboardingData['step1']) => {
    setOnboardingData((prev) => ({ ...prev, step1: data }))
    setCurrentStep(2)
  }

  const handleStep2 = (data: OnboardingData['step2']) => {
    setOnboardingData((prev) => ({ ...prev, step2: data }))
    setCurrentStep(3)
  }

  const handleStep3 = async (data: OnboardingData['step3']) => {
    setIsCompleting(true)
    setError(null)
    try {
      const completeData = { ...onboardingData, step3: data }
      setOnboardingData(completeData)

      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(completeData),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save')
      }

      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Failed to save your preferences. Please try again.')
      setIsCompleting(false)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  if (isCheckingAuth) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-background py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
            Let&apos;s Get You Started
          </h1>
          <p className="text-muted-foreground">
            We&apos;ll personalize your study experience in 3 easy steps
          </p>
        </div>

        <OnboardingProgress currentStep={currentStep} totalSteps={3} />

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-destructive/10 text-destructive border border-destructive/20">
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <div className="bg-card rounded-2xl border border-border p-8 sm:p-12">
          {currentStep === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-6">Study Preferences</h2>
              <Step1Preferences onNext={handleStep1} initialData={onboardingData.step1} />
            </div>
          )}
          {currentStep === 2 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-6">Add Your First Subject</h2>
              <Step2Subject onBack={handleBack} onNext={handleStep2} initialData={onboardingData.step2} />
            </div>
          )}
          {currentStep === 3 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-6">Syllabus & Topics</h2>
              <Step3Syllabus
                onBack={handleBack}
                onComplete={handleStep3}
                initialData={onboardingData.step3}
                isSubmitting={isCompleting}
              />
            </div>
          )}
        </div>

        <div className="text-center mt-8 text-sm text-muted-foreground">
          Step {currentStep} of 3
        </div>
      </div>
    </div>
  )
}
