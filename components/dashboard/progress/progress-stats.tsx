import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, Target, Flame } from 'lucide-react'
import { getProgressStats } from '@/lib/actions/database'

export async function ProgressStats() {
  const stats = await getProgressStats()

  const statItems = [
    {
      icon: Clock,
      label: 'Total Study Hours',
      value: stats.totalStudyHours.toString(),
      subtitle: 'This month',
      badge: stats.monthlyChange > 0 ? `+${stats.monthlyChange}% vs last month` : 'Keep going!',
    },
    {
      icon: Target,
      label: 'Topics Completed',
      value: stats.topicsCompleted.toString(),
      subtitle: `Out of ${stats.totalTopics}`,
      badge: stats.totalTopics > 0 
        ? `${Math.round((stats.topicsCompleted / stats.totalTopics) * 100)}% coverage` 
        : 'Add subjects to track',
    },
    {
      icon: Flame,
      label: 'Average Daily Time',
      value: stats.avgDailyTime >= 60 
        ? `${Math.floor(stats.avgDailyTime / 60)}h ${stats.avgDailyTime % 60}m`
        : `${stats.avgDailyTime}m`,
      subtitle: 'Last 7 days',
      badge: stats.avgDailyTime >= 60 ? 'Great pace!' : 'Build consistency',
    },
  ]

  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
      {statItems.map((stat, index) => {
        const Icon = stat.icon
        return (
          <Card key={index}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Icon className="h-4 w-4 text-primary" />
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
              <Badge variant="secondary" className="mt-2 text-xs">
                {stat.badge}
              </Badge>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
