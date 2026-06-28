'use client'

import { useSubscription } from '@/lib/subscription-context'
import { Progress } from '@/components/ui/progress'

export function SubjectCounter() {
  const { subjectCount, userTier } = useSubscription()
  const limit = userTier === 'free' ? 2 : Infinity

  if (userTier !== 'free') return null

  return (
    <div className="mb-6 p-4 bg-card border border-border rounded-lg space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">Subjects Used</span>
        <span className="text-sm font-semibold text-primary">
          {subjectCount} / {limit}
        </span>
      </div>
      <Progress value={(subjectCount / limit) * 100} className="h-2" />
      <p className="text-xs text-muted-foreground">
        {limit - subjectCount} subject{limit - subjectCount !== 1 ? 's' : ''} remaining
      </p>
    </div>
  )
}
