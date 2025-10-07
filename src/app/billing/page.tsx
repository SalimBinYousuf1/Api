'use client'

import { useState, useEffect } from 'react'
import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { 
  CreditCard, 
  DollarSign, 
  TrendingUp, 
  AlertCircle,
  Check,
  Zap,
  Crown,
  Rocket,
  Star,
  Loader2
} from 'lucide-react'

interface BillingPlan {
  id: string
  name: string
  price: number
  credits: number
  features: string[]
  popular?: boolean
  icon: React.ComponentType<{ className?: string }>
}

interface Payment {
  id: string
  amount: number
  status: string
  paymentMethod: string
  description: string
  createdAt: string
}

interface UserCredits {
  credits: number
  totalSpent: number
  lastPayment: string | null
}

const PLANS: BillingPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: 10.00,
    credits: 100,
    features: [
      '100 API credits',
      'Basic support',
      'Standard response time',
      'Access to OLL model'
    ],
    icon: Zap
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 50.00,
    credits: 600,
    features: [
      '600 API credits (20% bonus)',
      'Priority support',
      'Faster response time',
      'Access to OLL model',
      'Advanced analytics'
    ],
    popular: true,
    icon: Rocket
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 200.00,
    credits: 3000,
    features: [
      '3000 API credits (50% bonus)',
      '24/7 dedicated support',
      'Fastest response time',
      'Access to OLL model',
      'Advanced analytics',
      'Custom integrations',
      'SLA guarantee'
    ],
    icon: Crown
  }
]

export default function Billing() {
  const [userCredits, setUserCredits] = useState<UserCredits | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [processingPayment, setProcessingPayment] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    loadBillingData()
  }, [])

  const loadBillingData = async () => {
    try {
      setLoading(true)
      
      // Load user credits (mock data for now)
      setUserCredits({
        credits: 25.50,
        totalSpent: 124.75,
        lastPayment: '2024-01-15T10:30:00Z'
      })

      // Load payment history (mock data for now)
      setPayments([
        {
          id: '1',
          amount: 50.00,
          status: 'completed',
          paymentMethod: 'stripe',
          description: 'Pro plan - 600 credits',
          createdAt: '2024-01-15T10:30:00Z'
        },
        {
          id: '2',
          amount: 10.00,
          status: 'completed',
          paymentMethod: 'stripe',
          description: 'Basic plan - 100 credits',
          createdAt: '2024-01-01T12:15:00Z'
        }
      ])
    } catch (error) {
      console.error('Error loading billing data:', error)
      setError('Failed to load billing information')
    } finally {
      setLoading(false)
    }
  }

  const handlePurchaseCredits = async (planId: string) => {
    setSelectedPlan(planId)
    setProcessingPayment(true)
    setError(null)
    setSuccess(null)

    try {
      const plan = PLANS.find(p => p.id === planId)
      if (!plan) throw new Error('Invalid plan')

      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'demo-user-id'
        },
        body: JSON.stringify({
          plan: planId as 'basic' | 'pro' | 'enterprise',
          userId: 'demo-user-id'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to initiate payment')
      }

      const data = await response.json()
      
      // Simulate payment processing
      setTimeout(() => {
        setSuccess(`Successfully purchased ${plan.name} plan! ${plan.credits} credits added to your account.`)
        setUserCredits(prev => prev ? {
          ...prev,
          credits: prev.credits + plan.credits,
          totalSpent: prev.totalSpent + plan.price,
          lastPayment: new Date().toISOString()
        } : null)
        
        // Add to payment history
        setPayments(prev => [{
          id: Date.now().toString(),
          amount: plan.price,
          status: 'completed',
          paymentMethod: 'stripe',
          description: `${plan.name} plan - ${plan.credits} credits`,
          createdAt: new Date().toISOString()
        }, ...prev])
        
        setProcessingPayment(false)
        setSelectedPlan(null)
      }, 2000)

    } catch (error) {
      console.error('Error processing payment:', error)
      setError('Failed to process payment. Please try again.')
      setProcessingPayment(false)
      setSelectedPlan(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Billing & Credits</h2>
            <p className="text-muted-foreground">
              Manage your credits and payment history
            </p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert>
            <Check className="h-4 w-4" />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {/* Credits Overview */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Credits</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${userCredits?.credits.toFixed(2) || '0.00'}</div>
              <p className="text-xs text-muted-foreground">
                Ready to use
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${userCredits?.totalSpent.toFixed(2) || '0.00'}</div>
              <p className="text-xs text-muted-foreground">
                All time spending
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Last Payment</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold">
                {userCredits?.lastPayment ? formatDate(userCredits.lastPayment) : 'No payments yet'}
              </div>
              <p className="text-xs text-muted-foreground">
                Most recent transaction
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="plans" className="space-y-4">
          <TabsList>
            <TabsTrigger value="plans">Purchase Credits</TabsTrigger>
            <TabsTrigger value="history">Payment History</TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="space-y-4">
            <div className="grid gap-6 md:grid-cols-3">
              {PLANS.map((plan) => {
                const Icon = plan.icon
                return (
                  <Card key={plan.id} className={`relative ${plan.popular ? 'border-primary' : ''}`}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-primary text-primary-foreground">
                          <Star className="w-3 h-3 mr-1" />
                          Most Popular
                        </Badge>
                      </div>
                    )}
                    <CardHeader className="text-center pb-4">
                      <div className="mx-auto w-12 h-12 bg-muted rounded-lg flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6" />
                      </div>
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      <div className="mt-4">
                        <span className="text-3xl font-bold">${plan.price.toFixed(2)}</span>
                        <span className="text-muted-foreground">/ {plan.credits} credits</span>
                      </div>
                      {plan.credits > 100 && (
                        <Badge variant="secondary" className="mt-2">
                          Save {((plan.credits - (plan.price * 10)) / (plan.price * 10) * 100).toFixed(0)}%
                        </Badge>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ul className="space-y-2">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-center text-sm">
                            <Check className="w-4 h-4 mr-2 text-green-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Button 
                        className="w-full" 
                        variant={plan.popular ? "default" : "outline"}
                        onClick={() => handlePurchaseCredits(plan.id)}
                        disabled={processingPayment && selectedPlan === plan.id}
                      >
                        {processingPayment && selectedPlan === plan.id ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          `Purchase ${plan.name}`
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {payments.length === 0 ? (
                  <div className="text-center py-8">
                    <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No payments yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Purchase credits to see your payment history here
                    </p>
                    <Button onClick={() => setSelectedPlan('basic')}>
                      Purchase Credits
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>{formatDate(payment.createdAt)}</TableCell>
                          <TableCell>{payment.description}</TableCell>
                          <TableCell className="font-medium">
                            ${payment.amount.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {payment.paymentMethod.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={payment.status === 'completed' ? 'default' : 'secondary'}
                            >
                              {payment.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}