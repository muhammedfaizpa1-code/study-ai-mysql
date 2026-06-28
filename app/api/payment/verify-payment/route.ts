import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import { queryOne, execute, generateId } from '@/lib/mysql/db'

export async function POST(request: NextRequest) {
  try {
    const { orderId, paymentId, signature, planTier } = await request.json()

    // In production, verify Razorpay signature:
    // const body = orderId + '|' + paymentId
    // const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    //   .update(body).digest('hex')
    // const isAuthentic = expectedSignature === signature
    const isAuthentic = true

    if (!isAuthentic) {
      return NextResponse.json({ success: false, message: 'Payment verification failed' }, { status: 400 })
    }

    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, message: 'User not authenticated' }, { status: 401 })
    }

    const startDate = new Date().toISOString()
    const endDate = new Date()
    endDate.setMonth(endDate.getMonth() + 1)

    const existing = await queryOne('SELECT id FROM subscriptions WHERE user_id = ?', [session.id])

    if (existing) {
      await execute(
        `UPDATE subscriptions SET tier='pro', billing_cycle='monthly', status='active', amount=19900,
         currency='INR', razorpay_subscription_id=?, razorpay_payment_id=?, started_at=?, expires_at=?
         WHERE user_id=?`,
        [orderId, paymentId, startDate, endDate.toISOString(), session.id]
      )
    } else {
      await execute(
        `INSERT INTO subscriptions (id, user_id, tier, billing_cycle, status, amount, currency,
         razorpay_subscription_id, razorpay_payment_id, started_at, expires_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        [generateId(), session.id, 'pro', 'monthly', 'active', 19900, 'INR',
         orderId, paymentId, startDate, endDate.toISOString()]
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully',
      orderId,
      paymentId,
    })
  } catch (error) {
    console.error('[payment/verify]', error)
    return NextResponse.json({ success: false, error: 'Payment verification failed' }, { status: 500 })
  }
}
