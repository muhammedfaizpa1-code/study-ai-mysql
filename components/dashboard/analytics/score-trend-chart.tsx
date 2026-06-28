'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer } from '@/components/ui/chart'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface ScoreTrendChartProps {
  data?: Array<{
    week: string
    score: number
  }>
}

export function ScoreTrendChart({ data }: ScoreTrendChartProps) {
  const hasData = data && data.length > 0

  return (
    <Card className="col-span-1 md:col-span-2">
      <CardHeader>
        <CardTitle>Performance Trend</CardTitle>
        <CardDescription>Weekly assessment scores and focus rating</CardDescription>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <ChartContainer
            config={{
              score: {
                label: 'Score',
                color: 'hsl(var(--primary))',
              },
            }}
            className="h-80"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis domain={[60, 100]} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary) / 0.2)"
                  animationDuration={1000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        ) : (
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            <p>Complete assessments to see your performance trend</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
