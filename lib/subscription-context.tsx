'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

export type UserTier = 'free' | 'pro'

interface SubscriptionContextType {
  userTier: UserTier
  subjectCount: number
  addSubject: () => boolean
  canAccessFeature: (feature: string) => boolean
  upgradeUser: (tier: UserTier) => void
  isFirstTime: boolean
  setIsFirstTime: (value: boolean) => void
  subscriptionData: {
    planName: string
    planPrice: number
    billingCycle: 'monthly' | 'yearly' | null
    nextBillingDate: string | null
    orderId: string | null
    paymentId: string | null
    startDate: string | null
  }
  updateSubscriptionData: (data: any) => void
  cancelSubscription: () => void
  refreshSubscription: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined)

const FREE_SUBJECT_LIMIT = 3

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [userTier, setUserTier] = useState<UserTier>('free')
  const [subjectCount, setSubjectCount] = useState(0)
  const [isFirstTime, setIsFirstTime] = useState(true)
  const [subscriptionData, setSubscriptionDataState] = useState({
    planName: 'Free Plan',
    planPrice: 0,
    billingCycle: null as 'monthly' | 'yearly' | null,
    nextBillingDate: null as string | null,
    orderId: null as string | null,
    paymentId: null as string | null,
    startDate: null as string | null,
  })

  const loadSubscription = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me')
      const { user } = await res.json()
      if (!user) return

      // Fetch subscription from API
      const subRes = await fetch('/api/subscription')
      if (subRes.ok) {
        const sub = await subRes.json()
        const tier = sub?.tier === 'pro' && sub?.status === 'active' ? 'pro' : 'free'
        setUserTier(tier)
        if (tier === 'pro') {
          setSubscriptionDataState({
            planName: 'Pro Plan',
            planPrice: 199,
            billingCycle: 'monthly',
            nextBillingDate: sub?.expires_at ? new Date(sub.expires_at).toLocaleDateString() : null,
            orderId: sub?.razorpay_subscription_id || null,
            paymentId: sub?.razorpay_payment_id || null,
            startDate: sub?.started_at ? new Date(sub.started_at).toLocaleDateString() : null,
          })
        }
      }
    } catch {}
  }, [])

  useEffect(() => { loadSubscription() }, [loadSubscription])

  const addSubject = () => {
    if (userTier === 'free' && subjectCount >= FREE_SUBJECT_LIMIT) return false
    setSubjectCount((c) => c + 1)
    return true
  }

  const canAccessFeature = (feature: string) => {
    if (userTier === 'pro') return true
    const freeFeatures = ['basic_subjects', 'basic_tasks', 'basic_progress']
    return freeFeatures.includes(feature)
  }

  const upgradeUser = (tier: UserTier) => {
    setUserTier(tier)
    if (tier === 'pro') {
      setSubscriptionDataState((prev) => ({ ...prev, planName: 'Pro Plan', planPrice: 199 }))
    }
  }

  const updateSubscriptionData = (data: any) => {
    setSubscriptionDataState((prev) => ({ ...prev, ...data }))
  }

  const cancelSubscription = () => {
    setUserTier('free')
    setSubscriptionDataState({
      planName: 'Free Plan', planPrice: 0, billingCycle: null,
      nextBillingDate: null, orderId: null, paymentId: null, startDate: null,
    })
  }

  return (
    <SubscriptionContext.Provider value={{
      userTier, subjectCount, addSubject, canAccessFeature, upgradeUser,
      isFirstTime, setIsFirstTime, subscriptionData, updateSubscriptionData,
      cancelSubscription, refreshSubscription: loadSubscription,
    }}>
      {children}
    </SubscriptionContext.Provider>
  )
}

export function useSubscription() {
  const ctx = useContext(SubscriptionContext)
  if (!ctx) throw new Error('useSubscription must be used inside SubscriptionProvider')
  return ctx
}
