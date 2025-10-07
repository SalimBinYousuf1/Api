import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface CheckoutRequest {
  plan: 'basic' | 'pro' | 'enterprise'
  userId: string
}

const PLANS = {
  basic: {
    name: 'Basic',
    price: 10.00,
    credits: 100,
    description: '$10 for 100 credits'
  },
  pro: {
    name: 'Pro',
    price: 50.00,
    credits: 600,
    description: '$50 for 600 credits (20% bonus)'
  },
  enterprise: {
    name: 'Enterprise',
    price: 200.00,
    credits: 3000,
    description: '$200 for 3000 credits (50% bonus)'
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CheckoutRequest = await request.json()
    const { plan, userId } = body

    if (!plan || !userId) {
      return NextResponse.json(
        { error: 'Plan and userId are required' },
        { status: 400 }
      )
    }

    if (!PLANS[plan as keyof typeof PLANS]) {
      return NextResponse.json(
        { error: 'Invalid plan' },
        { status: 400 }
      )
    }

    // Verify user exists
    const user = await db.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const planDetails = PLANS[plan as keyof typeof PLANS]

    // Create payment record
    const payment = await db.payment.create({
      data: {
        userId,
        amount: planDetails.price,
        status: 'pending',
        paymentMethod: 'stripe', // Could be 'razorpay' in future
        description: `${planDetails.name} plan - ${planDetails.description}`
      }
    })

    // In production, you would create a Stripe Checkout Session here
    // For demo purposes, we'll simulate successful payment
    setTimeout(async () => {
      try {
        // Update payment status
        await db.payment.update({
          where: { id: payment.id },
          data: { status: 'completed' }
        })

        // Add credits to user
        await db.user.update({
          where: { id: userId },
          data: {
            credits: {
              increment: planDetails.credits
            }
          }
        })

        // Create subscription record
        await db.subscription.create({
          data: {
            userId,
            plan: planDetails.name.toLowerCase(),
            price: planDetails.price,
            credits: planDetails.credits,
            billingCycle: 'onetime'
          }
        })

        console.log(`Payment completed: ${planDetails.name} plan for user ${userId}`)
      } catch (error) {
        console.error('Error processing payment:', error)
      }
    }, 2000) // Simulate 2-second payment processing

    return NextResponse.json({
      message: 'Payment initiated',
      paymentId: payment.id,
      plan: planDetails,
      // In production, return Stripe checkout URL
      checkoutUrl: `https://checkout.stripe.com/pay?payment_id=${payment.id}`
    })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}