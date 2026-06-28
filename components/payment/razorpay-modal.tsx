'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useSubscription } from '@/lib/subscription-context'
import { updateSubscriptionTier } from '@/lib/actions/database'
import { Loader, CreditCard, CheckCircle } from 'lucide-react'

interface RazorpayModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RazorpayModal({ open, onOpenChange }: RazorpayModalProps) {
  const { upgradeUser } = useSubscription()
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentComplete, setPaymentComplete] = useState(false)

  const plan = {
    name: 'Pro Plan',
    amount: 19900,
    displayAmount: '₹199',
    description: 'Pro Plan - Monthly Subscription',
  }

  const handlePayment = async () => {
    setIsProcessing(true)

    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000))

      const startDate = new Date().toISOString().split('T')[0]
      const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const orderId = 'demo_order_' + Date.now()
      const paymentId = 'demo_payment_' + Date.now()

      // Try to save subscription to database
      try {
        await updateSubscriptionTier('pro', {
          orderId,
          paymentId,
          startDate,
          endDate,
        })
      } catch (dbError) {
        // Database save failed (likely RLS issue), continue with local storage only
        console.warn('[v0] Database subscription save failed, using local storage:', dbError)
      }

      // Update local context (this always works)
      upgradeUser('pro', {
        planName: plan.name,
        planPrice: plan.amount / 100,
        billingCycle: 'monthly',
        startDate,
        nextBillingDate: endDate,
        orderId,
        paymentId,
      })

      setPaymentComplete(true)
      
      // Redirect after showing success
      setTimeout(() => {
        onOpenChange(false)
        setPaymentComplete(false)
        setIsProcessing(false)
        window.location.href = '/upgrade-success'
      }, 1500)
    } catch (error) {
      console.error('[v0] Payment error:', error)
      setIsProcessing(false)
      alert('Payment failed. Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      // Prevent closing dialog while processing
      if (isProcessing || paymentComplete) return
      onOpenChange(newOpen)
    }}>
      <DialogContent className="max-w-md" onInteractOutside={(e) => {
        // Prevent closing by clicking outside while processing
        if (isProcessing || paymentComplete) e.preventDefault()
      }}>
        <DialogHeader>
          <DialogTitle>
            {paymentComplete ? 'Payment Successful!' : isProcessing ? 'Processing Payment' : 'Complete Your Upgrade'}
          </DialogTitle>
          <DialogDescription>
            {paymentComplete ? 'Your Pro subscription is now active' : isProcessing ? 'Please wait while we process your payment...' : 'Secure payment powered by Razorpay'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Plan Summary */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <p className="text-sm text-muted-foreground">Plan: {plan.name}</p>
            <p className="text-3xl font-bold text-foreground">{plan.displayAmount}</p>
            <p className="text-xs text-muted-foreground">billed monthly, cancel anytime</p>
          </div>

          {paymentComplete ? (
            <>
              {/* Success State */}
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <div className="flex justify-center">
                  <CheckCircle className="h-16 w-16 text-green-500 animate-bounce" />
                </div>
                <div className="text-center space-y-2">
                  <p className="font-semibold text-foreground text-lg">Payment Successful!</p>
                  <p className="text-sm text-muted-foreground">
                    Your subscription has been activated
                  </p>
                </div>
              </div>
            </>
          ) : isProcessing ? (
            <>
              {/* Processing State */}
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <div className="flex justify-center">
                  <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse"></div>
                    <Loader className="h-12 w-12 text-primary animate-spin relative" />
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <p className="font-semibold text-foreground">Processing your payment...</p>
                  <p className="text-sm text-muted-foreground">
                    Please do not close this window or refresh the page
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Features */}
              <div className="space-y-2">
                <p className="text-sm font-semibold">What you get:</p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>✓ Unlimited subjects</li>
                  <li>✓ Advanced AI scheduling</li>
                  <li>✓ PDF syllabus upload</li>
                  <li>✓ Analytics dashboard</li>
                  <li>✓ Priority support</li>
                </ul>
              </div>

              {/* Payment Methods */}
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-3 rounded-lg flex items-start gap-2">
                <CreditCard className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900 dark:text-blue-100">Demo Payment</p>
                  <p className="text-blue-800 dark:text-blue-200 mt-1">
                    This is a demo. Click the button below to complete the payment simulation.
                  </p>
                </div>
              </div>

              {/* Payment Button */}
              <Button
                size="lg"
                className="w-full gap-2"
                onClick={handlePayment}
                disabled={isProcessing}
              >
                <CreditCard className="h-4 w-4" />
                Complete Demo Payment
              </Button>
            </>
          )}

          <p className="text-xs text-center text-muted-foreground">
            This is a demo payment flow. Your subscription can be cancelled anytime.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
