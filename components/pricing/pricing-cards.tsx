'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check, X } from 'lucide-react'
import { useSubscription } from '@/lib/subscription-context'
import { useRouter } from 'next/navigation'
import { RazorpayModal } from '@/components/payment/razorpay-modal'

interface PricingTier {
  name: string
  description: string
  monthlyPrice: number
  features: string[]
  cta: string
  tier: 'free' | 'pro'
}

const tiers: PricingTier[] = [
  {
    name: 'Free',
    description: 'Perfect for getting started',
    monthlyPrice: 0,
    cta: 'Current Plan',
    tier: 'free',
    features: [
      'Up to 2 subjects',
      'Basic AI study plan',
      'Simple task checklist',
      'Basic calendar view',
      'No credit card required',
    ],
  },
  {
    name: 'Pro',
    description: 'For serious students',
    monthlyPrice: 199,
    cta: 'Upgrade to Pro',
    tier: 'pro',
    features: [
      'Unlimited subjects',
      'Advanced AI scheduling',
      'Adaptive rescheduling',
      'Predictive alerts',
      'PDF syllabus upload',
      'Analytics dashboard',
      'Resource recommendations',
      'Priority support',
    ],
  },
]

const allFeatures = [
  { name: 'Subjects', free: 'Up to 2', pro: 'Unlimited' },
  { name: 'AI Study Plans', free: 'Basic', pro: 'Advanced' },
  { name: 'Adaptive Rescheduling', free: false, pro: true },
  { name: 'Predictive Alerts', free: false, pro: true },
  { name: 'PDF Upload', free: false, pro: true },
  { name: 'Analytics Dashboard', free: false, pro: true },
  { name: 'Resource Recommendations', free: false, pro: true },
  { name: 'Priority Support', free: false, pro: true },
]

interface PricingCardsProps {
  isYearly?: boolean
}

export function PricingCards({ isYearly = false }: PricingCardsProps) {
  const { userTier } = useSubscription()
  const router = useRouter()
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)

  const handleUpgrade = (tier: 'free' | 'pro') => {
    if (tier === 'free') {
      router.push('/dashboard')
      return
    }

    // Open payment modal for pro
    setPaymentModalOpen(true)
  }

  return (
    <>
      <div className="space-y-12">
        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {tiers.map((tier, index) => (
            <div
              key={index}
              className="relative rounded-2xl border border-border transition-all overflow-hidden"
            >
              {/* Background */}
              <div className="absolute inset-0 bg-card" />

              <div className="relative p-8 space-y-8">
                {/* Header */}
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">{tier.name}</h3>
                  <p className="text-sm text-muted-foreground">{tier.description}</p>
                </div>

                {/* Pricing */}
                <div className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-foreground">
                      {tier.monthlyPrice === 0 ? 'Free' : `₹${tier.monthlyPrice}`}
                    </span>
                    <span className="text-muted-foreground">
                      {tier.monthlyPrice > 0 ? '/month' : 'forever'}
                    </span>
                  </div>
                </div>

                {/* CTA Button */}
                <Button
                  className="w-full"
                  variant="default"
                  size="lg"
                  onClick={() => handleUpgrade(tier.tier)}
                  disabled={userTier === tier.tier}
                >
                  {userTier === tier.tier ? 'Current Plan' : tier.cta}
                </Button>

                {/* Divider */}
                <div className="border-t border-border" />

                {/* Features */}
                <ul className="space-y-4">
                  {tier.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Feature Comparison Table */}
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="bg-muted p-6 border-b border-border">
            <h2 className="text-2xl font-bold text-foreground">Feature Comparison</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-6 py-4 font-semibold text-foreground bg-muted">
                    Feature
                  </th>
                  <th className="text-center px-6 py-4 font-semibold text-foreground">Free</th>
                  <th className="text-center px-6 py-4 font-semibold text-foreground">Pro</th>
                </tr>
              </thead>
              <tbody>
                {allFeatures.map((feature, index) => (
                  <tr key={index} className="border-b border-border hover:bg-muted/50">
                    <td className="text-left px-6 py-4 text-foreground text-sm">{feature.name}</td>
                    <td className="text-center px-6 py-4">
                      {typeof feature.free === 'boolean' ? (
                        feature.free ? (
                          <Check className="w-5 h-5 text-primary inline" />
                        ) : (
                          <X className="w-5 h-5 text-muted-foreground inline" />
                        )
                      ) : (
                        <span className="text-sm text-foreground">{feature.free}</span>
                      )}
                    </td>
                    <td className="text-center px-6 py-4">
                      {typeof feature.pro === 'boolean' ? (
                        feature.pro ? (
                          <Check className="w-5 h-5 text-primary inline" />
                        ) : (
                          <X className="w-5 h-5 text-muted-foreground inline" />
                        )
                      ) : (
                        <span className="text-sm text-foreground">{feature.pro}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Razorpay Modal */}
      <RazorpayModal
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
      />
    </>
  )
}

