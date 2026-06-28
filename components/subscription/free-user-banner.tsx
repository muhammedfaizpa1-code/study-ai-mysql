'use client'

import { useSubscription } from '@/lib/subscription-context'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'

export function FreeUserBanner() {
  const { userTier } = useSubscription()
  const [dismissed, setDismissed] = useState(false)

  if (userTier !== 'free' || dismissed) return null

  return (
    <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
      <p className="text-sm text-amber-900">
        You're on the Free plan · 2 subjects max · Basic schedule only
      </p>
      <div className="flex items-center gap-2">
        <Link href="/pricing">
          <Button variant="ghost" size="sm" className="text-amber-900 hover:bg-amber-100">
            Upgrade
          </Button>
        </Link>
        <button
          onClick={() => setDismissed(true)}
          className="p-1 hover:bg-amber-100 rounded transition-colors"
        >
          <X className="h-4 w-4 text-amber-900" />
        </button>
      </div>
    </div>
  )
}
