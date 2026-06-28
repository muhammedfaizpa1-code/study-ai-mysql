'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, CheckCircle2, Clock, Calendar, ArrowRight } from 'lucide-react'
import { getWeeklySchedule } from '@/lib/actions/database'

interface ScheduleSession {
  id: string
  title: string
  subject: string
  time: string
  duration: number
  day: string
  date: string
  color: string
  status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'rescheduled'
  rescheduledFromDate: string | null
}

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const colorMap: Record<string, string> = {
  '#4F46E5': 'bg-indigo-100 border-indigo-300',
  '#3B82F6': 'bg-blue-100 border-blue-300',
  '#10B981': 'bg-emerald-100 border-emerald-300',
  '#F59E0B': 'bg-amber-100 border-amber-300',
  '#EF4444': 'bg-red-100 border-red-300',
  '#8B5CF6': 'bg-purple-100 border-purple-300',
  '#EC4899': 'bg-pink-100 border-pink-300',
}

const statusStyles = {
  completed: 'opacity-60 bg-green-50 border-green-300',
  in_progress: 'bg-blue-50 border-blue-300',
  pending: '',
  skipped: 'opacity-50 bg-gray-50 border-gray-300',
  rescheduled: 'opacity-50 bg-orange-50 border-orange-300',
}

function getColorClasses(color: string, status: string) {
  if (status === 'completed') return 'bg-green-50 border-green-400'
  if (status === 'skipped') return 'bg-gray-50 border-gray-300 opacity-60'
  if (status === 'rescheduled') return 'bg-orange-50 border-orange-400'
  return colorMap[color] || 'bg-gray-100 border-gray-300'
}

export function WeeklyCalendar() {
  const [sessions, setSessions] = useState<ScheduleSession[]>([])
  const [loading, setLoading] = useState(true)
  const [weekDates, setWeekDates] = useState<Record<string, string>>({})
  const [todayStr, setTodayStr] = useState('')
  const fetchSchedule = async () => {
    try {
      const today = new Date()
      setTodayStr(today.toISOString().split('T')[0])
      const monday = new Date(today)
      monday.setDate(today.getDate() - today.getDay() + 1)
      const dateMap: Record<string, string> = {}
      for (let i = 0; i < 7; i++) {
        const d = new Date(monday); d.setDate(monday.getDate() + i)
        const dn = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
        dateMap[dn[d.getDay()]] = d.toISOString().split('T')[0]
      }
      setWeekDates(dateMap)
      const tasks = await getWeeklySchedule()
      const mapped = (tasks || []).map((t: any) => ({
        id: t.id, title: t.title, subject: t.subject || 'General',
        time: t.time || '09:00', duration: t.duration || 60,
        day: t.day, date: dateMap[t.day] || '',
        color: t.color || '#4F46E5', status: t.status || 'pending',
        rescheduledFromDate: t.rescheduledFromDate || null,
      }))
      setSessions(mapped)
    } catch (error) {
      console.error('Error fetching schedule:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSchedule()

    return () => {}
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
          <CardDescription>Your AI-generated study schedule for this week</CardDescription>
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
        <CardTitle>Weekly Schedule</CardTitle>
        <CardDescription>Your AI-generated study schedule for this week</CardDescription>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No scheduled sessions this week</p>
            <p className="text-sm mt-1">Generate a study plan to see your schedule</p>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {daysOfWeek.map((day) => {
              const daySessions = sessions.filter(s => s.day === day)
              const isToday = weekDates[day] === todayStr
              const dateStr = weekDates[day]
              const formattedDate = dateStr ? new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''
              
              return (
                <div key={day} className={`space-y-2 p-2 rounded-lg ${isToday ? 'bg-primary/5 ring-2 ring-primary/20' : ''}`}>
                  <div className="flex items-center justify-between">
                    <h3 className={`font-semibold text-sm ${isToday ? 'text-primary' : ''}`}>
                      {day}
                      {isToday && <span className="ml-2 text-xs font-normal text-primary">(Today)</span>}
                    </h3>
                    <span className="text-xs text-muted-foreground">{formattedDate}</span>
                  </div>
                  <div className="space-y-2">
                    {daySessions.length > 0 ? (
                      daySessions.map((session) => (
                        <div
                          key={session.id}
                          className={`p-3 rounded-lg border-l-4 ${getColorClasses(session.color, session.status)} text-sm space-y-1 cursor-pointer hover:shadow-md transition-shadow relative`}
                        >
                          {session.status === 'completed' && (
                            <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 text-green-600" />
                          )}
                          {session.rescheduledFromDate && (
                            <div className="absolute top-2 right-2 flex items-center gap-1 text-xs text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                              <ArrowRight className="h-3 w-3" />
                              Moved
                            </div>
                          )}
                          <div className={`font-medium ${session.status === 'completed' ? 'line-through' : ''}`}>
                            {session.title}
                          </div>
                          {session.rescheduledFromDate && (
                            <div className="text-xs text-orange-600">
                              From {new Date(session.rescheduledFromDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </div>
                          )}
                          <div className="text-xs text-gray-600 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {session.time} - {session.duration}min
                          </div>
                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className="text-xs">
                              {session.subject}
                            </Badge>
                            {session.status !== 'pending' && (
                              <Badge 
                                variant="secondary" 
                                className={`text-xs ${
                                  session.status === 'completed' ? 'bg-green-100 text-green-700' : 
                                  session.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 
                                  session.status === 'rescheduled' ? 'bg-orange-100 text-orange-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}
                              >
                                {session.status === 'completed' ? 'Done' : 
                                 session.status === 'rescheduled' ? 'Rescheduled' :
                                 session.status.replace('_', ' ')}
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-muted-foreground p-2 text-center border border-dashed rounded-lg">
                        No sessions
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
