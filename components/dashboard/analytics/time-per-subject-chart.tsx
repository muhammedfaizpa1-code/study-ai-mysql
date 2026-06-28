'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer } from '@/components/ui/chart'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

interface TimePerSubjectChartProps {
  data: Array<{
    name: string
    value: number
  }>
}

const COLORS = ['#3b82f6', '#a855f7', '#eab308', '#22c55e', '#ef4444', '#f97316', '#06b6d4', '#ec4899']

export function TimePerSubjectChart({ data }: TimePerSubjectChartProps) {
  const hasData = data && data.length > 0

  return (
    <Card className="col-span-1 md:col-span-1">
      <CardHeader>
        <CardTitle>Time Distribution</CardTitle>
        <CardDescription>Study time per subject</CardDescription>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <ChartContainer
            config={{
              time: {
                label: 'Minutes',
                color: 'hsl(var(--primary))',
              },
            }}
            className="h-80"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${Math.round(value / 60)}h`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${Math.round(value / 60)}h ${value % 60}m`} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        ) : (
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            <p>Log study sessions to see distribution</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
