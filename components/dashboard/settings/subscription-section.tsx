'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, AlertCircle } from 'lucide-react'
import { useSubscription } from '@/lib/subscription-context'
import Link from 'next/link'
import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export function SubscriptionSection() {
  const { userTier, subscriptionData, cancelSubscription } = useSubscription()
  const [isCancelling, setIsCancelling] = useState(false)

  const isFreePlan = userTier === 'free'
  const isProPlan = userTier === 'pro'

  const handleCancelSubscription = async () => {
    setIsCancelling(true)
    try {
      // Simulate cancellation delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      cancelSubscription()
      setIsCancelling(false)
    } catch (error) {
      console.error('[v0] Error cancelling subscription:', error)
      setIsCancelling(false)
    }
  }

  if (isFreePlan) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Subscription & Billing</CardTitle>
          <CardDescription>Upgrade your plan to unlock more features</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-blue-900 dark:text-blue-100">You&apos;re on the Free Plan</p>
                  <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                    Upgrade to Pro to unlock advanced features like unlimited subjects, PDF uploads, and analytics.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Free Plan Includes:</p>
                <ul className="text-sm space-y-1 text-blue-800 dark:text-blue-200">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4" />
                    Up to 2 subjects
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4" />
                    Basic AI study plan
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4" />
                    Simple task checklist
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button asChild className="flex-1">
              <Link href="/pricing">
                View All Plans
              </Link>
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link href="/pricing?plan=pro">
                Upgrade to Pro
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Subscription & Billing</CardTitle>
            <CardDescription>Manage your active subscription</CardDescription>
          </div>
          <Badge className='bg-blue-600'>
            PRO PLAN
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Plan */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">{subscriptionData.planName}</p>
              <p className="text-sm text-muted-foreground capitalize">
                {subscriptionData.billingCycle} billing
              </p>
            </div>
            <Badge variant="outline" className="bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-200 border-green-200 dark:border-green-800">
              Active
            </Badge>
          </div>

          <div className="text-sm space-y-1">
            <p>
              <span className="font-medium">₹{subscriptionData.planPrice}</span> billed{' '}
              {subscriptionData.billingCycle === 'monthly' ? 'every month' : 'yearly'}
            </p>
            {subscriptionData.startDate && (
              <p className="text-muted-foreground">
                Started on: {new Date(subscriptionData.startDate).toLocaleDateString()}
              </p>
            )}
            {subscriptionData.nextBillingDate && (
              <p className="text-muted-foreground">
                Next billing date: {new Date(subscriptionData.nextBillingDate).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>

        {/* Benefits */}
        <div className="space-y-3 border-t pt-6">
          <p className="font-semibold">Your Benefits</p>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              Unlimited subjects
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              Advanced AI scheduling
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              PDF syllabus upload
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              Analytics dashboard
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              Priority support
            </li>
          </ul>
        </div>

        {/* Payment Actions */}
        <div className="flex gap-3 border-t pt-6">
          <Button variant="outline" className="flex-1">
            Manage Payment Method
          </Button>

          {/* Cancel Subscription Button - Only for Pro and Premium */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="flex-1 text-destructive hover:text-destructive">
                Cancel Subscription
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel Your Subscription?</AlertDialogTitle>
                <AlertDialogDescription>
                  You&apos;ll lose access to {isProPlan ? 'Pro' : 'Premium'} features and revert to the free plan.
                  This action cannot be undone. Your data will be preserved.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                <p>After cancellation, you&apos;ll be limited to:</p>
                <ul className="ml-4 space-y-1">
                  <li>• Up to 2 subjects</li>
                  <li>• Basic AI study plan</li>
                  <li>• Simple task checklist</li>
                </ul>
              </div>
              <div className="flex gap-2">
                <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleCancelSubscription}
                  disabled={isCancelling}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  {isCancelling ? 'Cancelling...' : 'Cancel Subscription'}
                </AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  )
}

