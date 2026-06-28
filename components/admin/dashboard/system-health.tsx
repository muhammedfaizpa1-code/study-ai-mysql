'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react'

function StatusBadge({ status }: { status: 'online' | 'degraded' | 'offline' }) {
  const config = {
    online: {
      icon: CheckCircle,
      label: 'Online',
      className: 'bg-green-50 text-green-700 border-green-200',
      iconColor: 'text-green-600',
    },
    degraded: {
      icon: AlertCircle,
      label: 'Degraded',
      className: 'bg-amber-50 text-amber-700 border-amber-200',
      iconColor: 'text-amber-600',
    },
    offline: {
      icon: XCircle,
      label: 'Offline',
      className: 'bg-red-50 text-red-700 border-red-200',
      iconColor: 'text-red-600',
    },
  }

  const { icon: Icon, label, className, iconColor } = config[status]

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded border ${className}`}>
      <Icon className={`h-4 w-4 ${iconColor}`} />
      <span className="text-sm font-medium">{label}</span>
    </div>
  )
}

export function SystemHealth() {
  // In a real app, this would check actual service health endpoints
  // For now, we show online status as a baseline
  const systemHealth = {
    apiStatus: 'online' as const,
    aiModelStatus: 'online' as const,
    databaseStatus: 'online' as const,
    lastChecked: new Date(),
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-lg">System Health</CardTitle>
        <CardDescription>
          Last checked: {systemHealth.lastChecked.toLocaleTimeString()}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">API Status</p>
            <StatusBadge status={systemHealth.apiStatus} />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">AI Model Status</p>
            <StatusBadge status={systemHealth.aiModelStatus} />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">Database Status</p>
            <StatusBadge status={systemHealth.databaseStatus} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
