'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer } from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface ProgressChartsProps {
  data: Array<{
    subject: string
    progress: number
    color?: string
  }>
}

export function ProgressCharts({ data }: ProgressChartsProps) {
  const hasData = data && data.length > 0

  return (
    <Card className="col-span-1 md:col-span-2">
      <CardHeader>
        <CardTitle>Subject-wise Progress</CardTitle>
        <CardDescription>Syllabus coverage by subject</CardDescription>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <ChartContainer
            config={{
              progress: {
                label: 'Progress %',
                color: 'hsl(var(--primary))',
              },
            }}
            className="h-80"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Bar dataKey="progress" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        ) : (
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            <p>Add subjects to see your progress</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
