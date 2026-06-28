'use client'

import { Button } from '@/components/ui/button'

interface BillingToggleProps {
  isYearly: boolean
  onToggle: (isYearly: boolean) => void
}

export function BillingToggle({ isYearly, onToggle }: BillingToggleProps) {
  return (
    <div className="flex items-center justify-center gap-4 mb-12">
      <span className={`text-sm font-medium ${!isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>
        Monthly
      </span>
      <button
        onClick={() => onToggle(!isYearly)}
        className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors ${
          isYearly ? 'bg-primary' : 'bg-muted'
        }`}
      >
        <span
          className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform ${
            isYearly ? 'translate-x-9' : 'translate-x-1'
          }`}
        />
      </button>
      <span className={`text-sm font-medium ${isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>
        Yearly
      </span>
      {isYearly && (
        <span className="ml-2 inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold">
          Save 17%
        </span>
      )}
    </div>
  )
}
