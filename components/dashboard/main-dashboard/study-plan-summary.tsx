'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { CheckCircle2, Circle, Loader2 } from 'lucide-react'
import { getTasksByDate } from '@/lib/actions/database'
import Link from 'next/link'

interface Task { id: string; title: string; completed: boolean; duration: number; subject: string }

export function StudyPlanSummary() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchTasks() {
      try {
        const today = new Date().toISOString().split('T')[0]
        const data = await getTasksByDate(today)
        setTasks((data || []).slice(0, 5).map((t: any) => ({
          id: t.id, title: t.title,
          completed: t.status === 'completed',
          duration: t.duration_minutes || 45,
          subject: t.subject?.name || 'General',
        })))
      } catch (error) {
        console.error('Error fetching tasks:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchTasks()
  }, [])

  const completedCount = tasks.filter(t => t.completed).length
  const totalCount = tasks.length
  const percentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0
  const totalMinutes = tasks.reduce((acc, t) => acc + t.duration, 0)
  const completedMinutes = tasks.filter(t => t.completed).reduce((acc, t) => acc + t.duration, 0)

  if (loading) {
    return (
      <Card className="col-span-1 md:col-span-2">
        <CardHeader><CardTitle>Today&apos;s Study Plan</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="col-span-1 md:col-span-2">
      <CardHeader>
        <CardTitle>Today&apos;s Study Plan</CardTitle>
        <CardDescription>
          {totalCount > 0
            ? `${completedCount} of ${totalCount} tasks completed • ${completedMinutes}min of ${totalMinutes}min studied`
            : 'No tasks scheduled for today'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {totalCount > 0 ? (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Daily Progress</span>
                <span className="text-sm font-semibold text-primary">{Math.round(percentage)}%</span>
              </div>
              <Progress value={percentage} className="h-2" />
            </div>
            <div className="space-y-3">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  {task.completed
                    ? <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    : <Circle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${task.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{task.title}</p>
                    <p className="text-xs text-muted-foreground">{task.subject} • {task.duration}min</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-4">
            <p className="text-muted-foreground text-sm mb-4">Create a study plan to get started</p>
          </div>
        )}
        <Button className="w-full" asChild>
          <Link href="/dashboard/schedule">View Full Schedule</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
