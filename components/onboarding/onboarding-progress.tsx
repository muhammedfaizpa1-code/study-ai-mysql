'use client'

import { Check } from 'lucide-react'

interface OnboardingProgressProps {
  currentStep: number
  totalSteps: number
}

export function OnboardingProgress({ currentStep, totalSteps }: OnboardingProgressProps) {
  const steps = [
    { step: 1, label: 'Preferences' },
    { step: 2, label: 'Subject' },
    { step: 3, label: 'Syllabus' },
  ]

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between">
        {steps.map((item, index) => (
          <div key={item.step} className="flex items-center">
            {/* Step Circle */}
            <div
              className={`relative w-12 h-12 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                item.step < currentStep
                  ? 'bg-primary text-primary-foreground'
                  : item.step === currentStep
                    ? 'bg-primary text-primary-foreground border-2 border-primary/50'
                    : 'bg-muted text-muted-foreground border-2 border-border'
              }`}
            >
              {item.step < currentStep ? (
                <Check className="w-5 h-5" />
              ) : (
                item.step
              )}
            </div>

            {/* Label */}
            <div className="ml-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Step {item.step}
              </p>
              <p className={`text-sm font-medium ${item.step === currentStep ? 'text-foreground' : 'text-muted-foreground'}`}>
                {item.label}
              </p>
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div
                className={`ml-6 h-1 flex-1 transition-all ${
                  item.step < currentStep ? 'bg-primary' : 'bg-muted'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="mt-8 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
        />
      </div>
    </div>
  )
}
