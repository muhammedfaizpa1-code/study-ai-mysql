'use client'

import Link from 'next/link'
import { useSubscription } from '@/lib/subscription-context'
import { Badge } from '@/components/ui/badge'

export function DashboardHeader() {
  const { userTier } = useSubscription()

  return (
    <div className="border-b border-border bg-background">
      <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        {/* Left side - Logo */}
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-foreground">StudyAI</span>
            <span className="text-xs text-muted-foreground">.in</span>
          </div>
        </Link>

        {/* Right side - Pro Tag */}
        <div className="flex items-center gap-4">
          {userTier === 'pro' && (
            <Badge className="bg-blue-500 hover:bg-blue-600 text-white">
              PRO
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}
