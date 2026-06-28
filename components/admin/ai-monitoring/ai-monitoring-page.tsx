'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CheckCircle, AlertCircle, RotateCw } from 'lucide-react'

interface AIMetric {
  id: string
  studentName: string
  subject: string
  createdAt: Date
  generationTime: number
  status: 'success' | 'failed'
  error?: string
}

interface AIMonitoringPageProps {
  metrics: AIMetric[]
}

function MetricCard({
  title,
  value,
  description,
  icon,
}: {
  title: string
  value: string | number
  description: string
  icon: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-slate-700">{title}</CardTitle>
          <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">{icon}</div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        <p className="text-xs text-slate-600 mt-1">{description}</p>
      </CardContent>
    </Card>
  )
}

export function AIMonitoringPage({ metrics }: AIMonitoringPageProps) {
  const successfulMetrics = metrics.filter((m) => m.status === 'success')
  const failedMetrics = metrics.filter((m) => m.status === 'failed')
  
  const avgGenerationTime = successfulMetrics.length > 0
    ? (successfulMetrics.reduce((sum, m) => sum + m.generationTime, 0) / successfulMetrics.length).toFixed(1)
    : '0'
    
  const successRate = metrics.length > 0
    ? ((successfulMetrics.length / metrics.length) * 100).toFixed(1)
    : '100'

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total AI Plans Generated"
          value={metrics.length.toLocaleString()}
          description="Recent generations"
          icon={<CheckCircle className="h-5 w-5" />}
        />
        <MetricCard
          title="Average Generation Time"
          value={`${avgGenerationTime}s`}
          description="Successful generations"
          icon={<RotateCw className="h-5 w-5" />}
        />
        <MetricCard
          title="Failed Generations"
          value={failedMetrics.length}
          description={failedMetrics.length > 0 ? 'Requires attention' : 'All systems good'}
          icon={<AlertCircle className="h-5 w-5" />}
        />
        <MetricCard
          title="Success Rate"
          value={`${successRate}%`}
          description="Overall reliability"
          icon={<CheckCircle className="h-5 w-5" />}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent AI Operations</CardTitle>
          <CardDescription>Latest AI plan generation activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow className="border-slate-200">
                  <TableHead className="text-slate-700 font-semibold">Student</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Subject</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Generated At</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Generation Time</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Status</TableHead>
                  <TableHead className="text-right text-slate-700 font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {metrics.length > 0 ? (
                  metrics.map((metric) => (
                    <TableRow key={metric.id} className="border-slate-200 hover:bg-slate-50">
                      <TableCell className="text-slate-900 font-medium">{metric.studentName}</TableCell>
                      <TableCell className="text-slate-600">{metric.subject}</TableCell>
                      <TableCell className="text-slate-600 text-sm">
                        {metric.createdAt.toLocaleTimeString()}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {metric.status === 'success' ? `${metric.generationTime}s` : '—'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            metric.status === 'success'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }
                        >
                          {metric.status === 'success' ? 'Success' : 'Failed'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {metric.status === 'failed' && (
                          <Button variant="outline" size="sm" className="gap-2">
                            <RotateCw className="h-3 w-3" />
                            Retry
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No AI operations recorded yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {failedMetrics.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Failures</CardTitle>
            <CardDescription>AI generation errors that need attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {failedMetrics.map((metric) => (
                <div
                  key={metric.id}
                  className="flex items-center justify-between p-3 border border-red-200 rounded-lg bg-red-50"
                >
                  <div>
                    <p className="font-medium text-red-900">{metric.studentName}</p>
                    <p className="text-sm text-red-700">{metric.error || 'Unknown error'}</p>
                  </div>
                  <Button variant="outline" size="sm">
                    Investigate
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
