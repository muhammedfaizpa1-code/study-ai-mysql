'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BookOpen, CheckCircle2, TrendingUp, Zap, Loader2 } from 'lucide-react'
import { getRecentActivity } from '@/lib/actions/database'

interface Activity {
  id: string
  type: 'study' | 'complete' | 'milestone' | 'insight'
  title: string
  description: string
  timestamp: string
  subject?: string
}

function getActivityIcon(type: Activity['type']) {
  switch (type) {
    case 'study': return <BookOpen className="h-4 w-4" />
    case 'complete': return <CheckCircle2 className="h-4 w-4" />
    case 'milestone': return <TrendingUp className="h-4 w-4" />
    case 'insight': return <Zap className="h-4 w-4" />
    default: return <BookOpen className="h-4 w-4" />
  }
}

function getActivityColor(type: Activity['type']) {
  switch (type) {
    case 'study': return 'bg-blue-50 text-blue-700'
    case 'complete': return 'bg-green-50 text-green-700'
    case 'milestone': return 'bg-purple-50 text-purple-700'
    case 'insight': return 'bg-amber-50 text-amber-700'
    default: return 'bg-gray-50 text-gray-700'
  }
}

function formatTimestamp(date: string) {
  const now = new Date()
  const activityDate = new Date(date)
  const diffMs = now.getTime() - activityDate.getTime()
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffHours / 24)
  if (diffHours < 1) return 'Just now'
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  return activityDate.toLocaleDateString()
}

export function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchActivities() {
      try {
        const logs = await getRecentActivity(10)
        const mapped: Activity[] = (logs || []).map((log: any) => {
          let type: Activity['type'] = 'study'
          let title = 'Study Session'
          let description = `Studied for ${log.study_duration_minutes || 0} minutes`
          if (log.topic_name) description = `${log.topic_name} - ${log.study_duration_minutes || 0}min`
          if (log.activity_type === 'topic_completed') { type = 'complete'; title = 'Topic Completed' }
          if ((log.notes || '').includes('milestone')) { type = 'milestone'; title = 'Milestone Reached!' }
          return {
            id: log.id, type, title, description,
            timestamp: formatTimestamp(log.logged_at || log.created_at),
            subject: log.subject_name,
          }
        })
        setActivities(mapped)
      } catch (error) {
        console.error('Error fetching activities:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchActivities()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your study activity this week</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Your study activity this week</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No recent activity</p>
            <p className="text-sm mt-1">Start studying to see your activity here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex gap-4 pb-4 border-b last:border-0 last:pb-0">
                <div className={`rounded-full p-2 h-fit ${getActivityColor(activity.type)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                    </div>
                    {activity.subject && (
                      <Badge variant="secondary" className="whitespace-nowrap">{activity.subject}</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{activity.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
