'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Loader2, RefreshCw, PartyPopper, SkipForward, ChevronRight } from 'lucide-react'
import { completeTask, generateStudySchedule, skipTask, loadNextDayTasks, getTasksByDate } from '@/lib/actions/database'
import { useToast } from '@/hooks/use-toast'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface DailyTask {
  id: string; title: string; subject: string; duration: number
  status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'rescheduled'; time: string | null
}

const statusColors = {
  completed: 'bg-green-100 text-green-800 border-green-300',
  in_progress: 'bg-blue-100 text-blue-800 border-blue-300',
  pending: 'bg-gray-100 text-gray-800 border-gray-300',
  skipped: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  rescheduled: 'bg-orange-100 text-orange-800 border-orange-300',
}

export function DailyTaskList() {
  const [tasks, setTasks] = useState<DailyTask[]>([])
  const [tomorrowTasks, setTomorrowTasks] = useState<DailyTask[]>([])
  const [showTomorrowTasks, setShowTomorrowTasks] = useState(false)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [showCompletionDialog, setShowCompletionDialog] = useState(false)
  const [loadingNextDay, setLoadingNextDay] = useState(false)
  const { toast } = useToast()

  useEffect(() => { fetchTasks() }, [])

  async function fetchTasks() {
    try {
      const today = new Date().toISOString().split('T')[0]
      const data = await getTasksByDate(today)
      const mapped: DailyTask[] = (data || []).map((t: any) => ({
        id: t.id, title: t.title,
        subject: t.subject?.name || 'General',
        duration: t.duration_minutes || 45,
        status: t.status,
        time: t.start_time ? String(t.start_time).slice(0, 5) : null,
      }))
      setTasks(mapped)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerateClick = async () => {
    setGenerating(true)
    try {
      const result = await generateStudySchedule()
      toast({ title: 'Schedule Generated', description: `Created ${result.tasksCreated} study tasks.` })
      fetchTasks()
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to generate schedule', variant: 'destructive' })
    } finally {
      setGenerating(false)
    }
  }

  const handleTaskComplete = async (taskId: string) => {
    try {
      await completeTask(taskId)
      await fetchTasks()
      const updated = tasks.map(t => t.id === taskId ? { ...t, status: 'completed' as const } : t)
      const allDone = updated.every(t => t.status === 'completed')
      if (allDone && updated.length > 0) setShowCompletionDialog(true)
    } catch (error) {
      console.error('Error completing task:', error)
      toast({ title: 'Error', description: 'Failed to complete task', variant: 'destructive' })
    }
  }

  const handleSkipTask = async (taskId: string) => {
    try {
      const result = await skipTask(taskId)
      toast({ title: 'Task Rescheduled', description: `Moved to ${result.rescheduledTo}` })
      fetchTasks()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to skip task', variant: 'destructive' })
    }
  }

  const handleLoadNextDay = async () => {
    setLoadingNextDay(true)
    try {
      const data = await loadNextDayTasks()
      const mapped: DailyTask[] = (data || []).map((t: any) => ({
        id: t.id, title: t.title,
        subject: t.subjects_name || 'General',
        duration: t.duration_minutes || 45,
        status: t.status, time: t.start_time ? String(t.start_time).slice(0, 5) : null,
      }))
      setTomorrowTasks(mapped)
      setShowCompletionDialog(false)
      setShowTomorrowTasks(true)
    } catch {
      toast({ title: 'Error', description: 'Failed to load tomorrow\'s tasks', variant: 'destructive' })
    } finally {
      setLoadingNextDay(false)
    }
  }

  const completedCount = tasks.filter(t => t.status === 'completed').length
  const totalCount = tasks.length

  if (loading) {
    return (
      <Card>
        <CardHeader><CardTitle>Today&apos;s Tasks</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Today&apos;s Tasks</CardTitle>
            <CardDescription>
              {totalCount > 0 ? `${completedCount} of ${totalCount} tasks completed` : 'No tasks scheduled for today'}
            </CardDescription>
          </div>
          <Button size="sm" variant="outline" className="gap-2" onClick={handleRegenerateClick} disabled={generating}>
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {generating ? 'Generating...' : 'Generate Schedule'}
          </Button>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No tasks scheduled for today.</p>
              <p className="text-sm mt-2">Click &quot;Generate Schedule&quot; to create a study plan!</p>
              <Button className="mt-4" onClick={handleRegenerateClick} disabled={generating}>
                {generating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                Generate Study Schedule
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div key={task.id} className={`flex items-center gap-3 p-3 rounded-lg border ${statusColors[task.status] || statusColors.pending}`}>
                  <Checkbox checked={task.status === 'completed'} onCheckedChange={() => handleTaskComplete(task.id)} disabled={task.status === 'completed'} />
                  <div className="flex-1">
                    <p className={`font-medium text-sm ${task.status === 'completed' ? 'line-through opacity-60' : ''}`}>{task.title}</p>
                    <p className="text-xs opacity-70">{task.time || 'No time set'} • {task.duration}min</p>
                  </div>
                  <Badge variant="outline" className="text-xs whitespace-nowrap">{task.subject}</Badge>
                  {(task.status === 'pending' || task.status === 'rescheduled') && (
                    <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => handleSkipTask(task.id)} title="Skip and reschedule">
                      <SkipForward className="h-3 w-3" />
                    </Button>
                  )}
                  <Badge variant="secondary" className={`text-xs whitespace-nowrap ${
                    task.status === 'completed' ? 'bg-green-100 text-green-800' :
                    task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                    task.status === 'rescheduled' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {task.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {showTomorrowTasks && tomorrowTasks.length > 0 && (
        <Card className="mt-4 border-dashed">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Tomorrow&apos;s Tasks</CardTitle>
                <CardDescription className="text-xs">Preview of {tomorrowTasks.length} tasks scheduled for tomorrow</CardDescription>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setShowTomorrowTasks(false)}>Hide</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 opacity-70">
              {tomorrowTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 p-2 rounded-lg border border-dashed bg-muted/30">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{task.time || 'No time set'} • {task.duration}min</p>
                  </div>
                  <Badge variant="outline" className="text-xs">{task.subject}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={showCompletionDialog} onOpenChange={setShowCompletionDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <PartyPopper className="h-5 w-5 text-primary" /> All Tasks Completed!
            </AlertDialogTitle>
            <AlertDialogDescription>
              Great work! You&apos;ve completed all your study tasks for today. Would you like to preview tomorrow&apos;s tasks?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Take a Break</AlertDialogCancel>
            <AlertDialogAction onClick={handleLoadNextDay} disabled={loadingNextDay} className="gap-2">
              {loadingNextDay ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
              Preview Tomorrow&apos;s Tasks
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
