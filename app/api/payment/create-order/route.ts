import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { amount, planTier, planName } = await request.json()

    // For demo purposes, we'll create a mock order
    // In production, use Razorpay SDK:
    // const Razorpay = require('razorpay');
    // const razorpay = new Razorpay({
    //   key_id: process.env.RAZORPAY_KEY_ID,
    //   key_secret: process.env.RAZORPAY_KEY_SECRET,
    // });

    // Mock order creation - in production, use actual Razorpay API
    const mockOrderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    return NextResponse.json({
      success: true,
      orderId: mockOrderId,
      amount,
      planTier,
      planName,
    })
  } catch (error) {
    console.error('[v0] Order creation error:', error)
    return NextResponse.json({ success: false, error: 'Failed to create order' }, { status: 500 })
  }
}
