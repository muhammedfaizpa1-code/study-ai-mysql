'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { CheckCircle2 } from 'lucide-react'
import { useSubscription } from '@/lib/subscription-context'

export default function UpgradeSuccessPage() {
  const router = useRouter()
  const { userTier, subscriptionData } = useSubscription()

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/dashboard')
    }, 5000)
    return () => clearTimeout(timer)
  }, [router])

  const benefitsByTier = {
    pro: [
      'Unlimited subjects',
      'Advanced AI scheduling',
      'Adaptive rescheduling',
      'Predictive alerts',
      'PDF syllabus upload',
      'Analytics dashboard',
      'Resource recommendations',
      'Priority support',
    ],
  }

  const titleByTier = {
    pro: "You're now on Pro",
  }

  const descriptionByTier = {
    pro: 'Congratulations! You can now add unlimited subjects and access all AI-powered features.',
  }

  const benefits = benefitsByTier.pro
  const title = titleByTier.pro
  const description = descriptionByTier.pro

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl"></div>
            <CheckCircle2 className="h-20 w-20 text-primary relative" />
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          <p className="text-lg text-muted-foreground">
            {description}
          </p>
          {subscriptionData.startDate && (
            <p className="text-sm text-muted-foreground">
              Subscription started: {new Date(subscriptionData.startDate).toLocaleDateString()}
            </p>
          )}
        </div>

        <div className="bg-primary/5 border border-primary/20 rounded-lg p-6 space-y-3">
          <h2 className="font-semibold text-foreground text-left">Your new benefits:</h2>
          <ul className="text-sm text-foreground text-left space-y-2">
            {benefits.map((benefit, index) => (
              <li key={index}>✓ {benefit}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <Button size="lg" onClick={() => router.push('/dashboard')} className="w-full">
            Go to Dashboard
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            onClick={() => router.push('/dashboard/settings')} 
            className="w-full"
          >
            View Subscription Details
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">
          Redirecting in 5 seconds...
        </p>
      </div>
    </div>
  )
}

