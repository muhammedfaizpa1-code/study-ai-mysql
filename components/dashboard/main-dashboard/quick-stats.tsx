import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getDashboardStats } from '@/lib/actions/database'

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  badge?: {
    label: string
    variant?: 'default' | 'secondary' | 'destructive' | 'outline'
  }
}

function StatCard({ title, value, subtitle, badge }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
          {title}
          {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </CardContent>
    </Card>
  )
}

export async function QuickStats() {
  const stats = await getDashboardStats()
  
  const getProgressBadge = (progress: number) => {
    if (progress >= 80) return { label: 'Excellent', variant: 'default' as const }
    if (progress >= 60) return { label: 'On track', variant: 'default' as const }
    if (progress >= 40) return { label: 'Needs work', variant: 'secondary' as const }
    return { label: 'Behind', variant: 'destructive' as const }
  }
  
  const getExamBadge = (days: number | null) => {
    if (days === null) return undefined
    if (days <= 7) return { label: 'Critical', variant: 'destructive' as const }
    if (days <= 14) return { label: 'Soon', variant: 'secondary' as const }
    return { label: 'Upcoming', variant: 'outline' as const }
  }

  return (
    <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
      <StatCard
        title="Total Subjects"
        value={stats.totalSubjects}
        subtitle="Active courses"
      />
      <StatCard
        title="Syllabus Coverage"
        value={`${stats.syllabusProgress}%`}
        badge={stats.totalTopics > 0 ? getProgressBadge(stats.syllabusProgress) : undefined}
      />
      <StatCard
        title="Study Streak"
        value={stats.studyStreak}
        subtitle="Days in a row"
      />
      <StatCard
        title="Days to Exam"
        value={stats.daysToNextExam ?? '-'}
        subtitle={stats.nextExamSubject || 'No exam scheduled'}
        badge={getExamBadge(stats.daysToNextExam)}
      />
    </div>
  )
}
