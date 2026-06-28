'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useStudyPlanner } from '@/components/study-planner/study-planner-context'
import { Calendar, Clock, BookOpen, TrendingUp } from 'lucide-react'

export default function PreviewPage() {
  const router = useRouter()
  const { state } = useStudyPlanner()
  const [selectedWeek, setSelectedWeek] = useState(1)

  if (!state.studyPlan) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          Study plan not found. Please generate one first.
        </p>
        <Button onClick={() => router.push('/dashboard/study-planner')}>
          Start Over
        </Button>
      </div>
    )
  }

  const plan = state.studyPlan
  const weeks = Math.ceil(
    (new Date(plan.endDate).getTime() - new Date(plan.startDate).getTime()) /
      (7 * 24 * 60 * 60 * 1000)
  )

  const getWeekSessions = (week: number) => {
    const weekStart = new Date(plan.startDate)
    weekStart.setDate(weekStart.getDate() + (week - 1) * 7)

    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)

    return plan.sessions.filter((session) => {
      const sessionDate = new Date(session.date)
      return sessionDate >= weekStart && sessionDate <= weekEnd
    })
  }

  const isFreeTier = true
  const isBeyondWeek1 = selectedWeek > 1

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Study Days</p>
              <p className="text-2xl font-bold mt-2">
                {new Set(plan.sessions.map((s) => s.date)).size} days
              </p>
            </div>
            <Calendar className="w-8 h-8 text-primary/20" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Study Hours</p>
              <p className="text-2xl font-bold mt-2">{plan.totalHours} hours</p>
            </div>
            <Clock className="w-8 h-8 text-primary/20" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Subjects</p>
              <p className="text-2xl font-bold mt-2">{plan.subjects.length}</p>
            </div>
            <BookOpen className="w-8 h-8 text-primary/20" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Exam Readiness</p>
              <p className="text-2xl font-bold mt-2">
                {Math.round(plan.examReadiness)}%
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-primary/20" />
          </div>
        </Card>
      </div>

      {/* Weekly Breakdown */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Weekly Breakdown</h2>
          {isFreeTier && isBeyondWeek1 && (
            <Badge variant="outline">Pro Feature</Badge>
          )}
        </div>

        <Tabs value={`week-${selectedWeek}`} onValueChange={(val) => {
          const week = parseInt(val.replace('week-', ''))
          setSelectedWeek(week)
        }}>
          <TabsList className="w-full justify-start overflow-x-auto">
            {Array.from({ length: Math.min(weeks, 4) }).map((_, i) => (
              <TabsTrigger
                key={i + 1}
                value={`week-${i + 1}`}
                disabled={isFreeTier && i > 0}
              >
                Week {i + 1}
              </TabsTrigger>
            ))}
          </TabsList>

          {Array.from({ length: Math.min(weeks, 4) }).map((_, i) => (
            <TabsContent
              key={i + 1}
              value={`week-${i + 1}`}
              className={isFreeTier && i > 0 ? 'relative opacity-50 pointer-events-none' : ''}
            >
              {isFreeTier && i > 0 && (
                <div className="absolute inset-0 flex items-center justify-center z-10 bg-white/50 backdrop-blur-sm rounded-lg">
                  <div className="text-center">
                    <p className="font-semibold mb-2">Unlock Full Plan</p>
                    <Button size="sm">Upgrade to Pro</Button>
                  </div>
                </div>
              )}

              <div className="mt-4 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Topics</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Type</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getWeekSessions(i + 1).map((session, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">
                          {new Date(session.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge
                            style={{
                              backgroundColor: plan.subjects.find(
                                (s) => s.name === session.subject
                              )?.color,
                              color: 'white',
                            }}
                          >
                            {session.subject}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {session.topics.join(', ')}
                        </TableCell>
                        <TableCell>{session.duration} min</TableCell>
                        <TableCell>
                          <Badge variant="outline">{session.type}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-end">
        <Button
          variant="outline"
          onClick={() => router.push('/dashboard/study-planner/preferences')}
        >
          Regenerate
        </Button>
        <Button onClick={() => router.push('/dashboard')}>
          Save & Go to Dashboard
        </Button>
      </div>
    </div>
  )
}
