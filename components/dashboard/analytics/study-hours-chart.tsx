'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer } from '@/components/ui/chart'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface StudyHoursChartProps {
  data: Array<{
    date: string
    hours: number
  }>
}

export function StudyHoursChart({ data }: StudyHoursChartProps) {
  const hasData = data && data.length > 0

  return (
    <Card className="col-span-1 md:col-span-2">
      <CardHeader>
        <CardTitle>Study Hours Trend</CardTitle>
        <CardDescription>Last 30 days of study activity</CardDescription>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <ChartContainer
            config={{
              hours: {
                label: 'Hours',
                color: 'hsl(var(--primary))',
              },
            }}
            className="h-80"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => `${value}h`} />
                <Line
                  type="monotone"
                  dataKey="hours"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        ) : (
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            <p>Log study sessions to see your trends</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
