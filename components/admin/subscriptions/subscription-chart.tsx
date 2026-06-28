'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

interface SubscriptionChartProps {
  subscriptionData?: {
    free: number
    pro: number
    monthlyRevenue?: string
    currency?: string
  }
}

export function SubscriptionChart({ subscriptionData }: SubscriptionChartProps) {
  const freeCount = subscriptionData?.free ?? 0
  const proCount = subscriptionData?.pro ?? 0
  const total = freeCount + proCount
  
  const data = [
    { name: 'Free', value: freeCount, color: '#E5E7EB' },
    { name: 'Pro', value: proCount, color: '#3B82F6' },
  ]

  // Use actual revenue from database, fallback to calculated estimate
  const monthlyRecurring = subscriptionData?.monthlyRevenue ?? (proCount * 190).toFixed(0)
  const currency = subscriptionData?.currency ?? 'INR'
  const currencySymbol = currency === 'INR' ? '₹' : '$'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">Subscription Distribution</CardTitle>
          <CardDescription>Active subscriptions by plan type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            {total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value} users`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                No subscription data yet
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-700">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{total}</div>
            <p className="text-xs text-slate-600 mt-1">Active on platform</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-700">Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{currencySymbol}{monthlyRecurring}</div>
            <p className="text-xs text-slate-600 mt-1">Recurring revenue</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-700">Pro Users %</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {total > 0 ? ((proCount / total) * 100).toFixed(1) : '0'}%
            </div>
            <p className="text-xs text-slate-600 mt-1">Of total base</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
