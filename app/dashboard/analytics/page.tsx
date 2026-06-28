import { StudyHoursChart } from '@/components/dashboard/analytics/study-hours-chart'
import { TimePerSubjectChart } from '@/components/dashboard/analytics/time-per-subject-chart'
import { ScoreTrendChart } from '@/components/dashboard/analytics/score-trend-chart'
import { PredictiveAlert } from '@/components/dashboard/analytics/predictive-alert'
import { getStudyHoursData, getTimePerSubject, getSubjects } from '@/lib/actions/database'

export default async function AnalyticsPage() {
  const [studyHoursData, timePerSubject, subjects] = await Promise.all([
    getStudyHoursData(),
    getTimePerSubject(),
    getSubjects(),
  ])

  // Transform subjects for predictive alert
  const subjectsForAlert = subjects.map(s => ({
    name: s.name,
    progress_percentage: s.progress_percentage || 0,
    exam_date: s.exam_date,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-2">Deep insights into your study patterns and performance.</p>
      </div>

      <PredictiveAlert subjects={subjectsForAlert} />

      <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
        <StudyHoursChart data={studyHoursData} />
        <TimePerSubjectChart data={timePerSubject} />
      </div>

      <ScoreTrendChart />
    </div>
  )
}
