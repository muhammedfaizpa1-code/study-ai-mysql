'use client'

import { PricingCards } from '@/components/pricing/pricing-cards'

export default function PricingPage() {
  return (
    <div className="py-20 sm:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl sm:text-6xl font-bold text-foreground mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose the perfect plan for your study needs. No hidden fees, cancel anytime.
          </p>
        </div>

        {/* Pricing Cards */}
        <PricingCards />

        {/* FAQ Section */}
        <div className="mt-20 pt-20 border-t border-border">
          <h2 className="text-3xl font-bold text-foreground text-center mb-12">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            <div>
              <h3 className="font-semibold text-foreground mb-2">Can I change my plan?</h3>
              <p className="text-muted-foreground text-sm">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">Do you offer refunds?</h3>
              <p className="text-muted-foreground text-sm">
                We offer a 30-day money-back guarantee if you&apos;re not satisfied with your subscription.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">Is there a student discount?</h3>
              <p className="text-muted-foreground text-sm">
                Yes! Students with a valid .edu email get 30% off all paid plans.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">What payment methods do you accept?</h3>
              <p className="text-muted-foreground text-sm">
                We accept all major credit cards, debit cards, and UPI payments.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

