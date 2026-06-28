'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface HeatmapData {
  date: string
  dayName: string
  activity: number
}

interface ActivityHeatmapProps {
  data: HeatmapData[]
}

const getActivityColor = (activity: number) => {
  const colors = ['bg-gray-100', 'bg-blue-100', 'bg-blue-300', 'bg-blue-500', 'bg-blue-700', 'bg-primary']
  return colors[activity] || colors[0]
}

const getActivityLabel = (activity: number) => {
  const labels = ['No activity', 'Light', 'Moderate', 'Good', 'Great', 'Excellent']
  return labels[activity] || labels[0]
}

export function ActivityHeatmap({ data }: ActivityHeatmapProps) {
  // Group data by weeks
  const weeks: HeatmapData[][] = []
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7))
  }

  return (
    <Card className="col-span-1 md:col-span-1">
      <CardHeader>
        <CardTitle>Activity Heatmap</CardTitle>
        <CardDescription>Your 12-week study activity</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-center gap-1">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-1">
                {week.map((day) => (
                  <div
                    key={day.date}
                    className={`w-4 h-4 rounded-sm ${getActivityColor(day.activity)} cursor-pointer hover:ring-1 hover:ring-gray-300 transition-all`}
                    title={`${day.date}: ${getActivityLabel(day.activity)}`}
                  />
                ))}
              </div>
            ))}
          </div>
          
          <div className="pt-4 border-t space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Activity Legend</p>
            <div className="flex gap-2 flex-wrap text-xs">
              {['No activity', 'Light', 'Moderate', 'Good', 'Great', 'Excellent'].map((label, idx) => (
                <div key={label} className="flex items-center gap-1">
                  <div className={`w-3 h-3 rounded-sm ${getActivityColor(idx)}`} />
                  <span className="text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
