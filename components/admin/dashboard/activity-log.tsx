'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, Clock, AlertCircle } from 'lucide-react'

interface ActivityItem {
  id: string
  action: string
  studentName: string
  studentEmail: string
  timestamp: Date
  status: 'success' | 'pending' | 'failed'
  details?: string
}

interface ActivityLogProps {
  activities: ActivityItem[]
}

function ActivityStatusIcon({ status }: { status: 'success' | 'pending' | 'failed' }) {
  const icons = {
    success: <CheckCircle className="h-4 w-4 text-green-600" />,
    pending: <Clock className="h-4 w-4 text-amber-600" />,
    failed: <AlertCircle className="h-4 w-4 text-red-600" />,
  }
  return icons[status]
}

export function ActivityLog({ activities }: ActivityLogProps) {
  const hasActivities = activities && activities.length > 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
        <CardDescription>Latest actions on the platform</CardDescription>
      </CardHeader>
      <CardContent>
        {hasActivities ? (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4 pb-4 border-b last:border-0">
                <div className="mt-1">
                  <ActivityStatusIcon status={activity.status} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="font-medium text-slate-900 text-sm">{activity.action}</p>
                    <span className="text-xs text-slate-500 whitespace-nowrap">
                      {activity.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {activity.studentName} ({activity.studentEmail})
                  </p>
                  {activity.details && (
                    <p className="text-xs text-slate-500 mt-1">{activity.details}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">No recent activity</p>
        )}
      </CardContent>
    </Card>
  )
}
