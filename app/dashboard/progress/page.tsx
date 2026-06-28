import { ProgressStats } from '@/components/dashboard/progress/progress-stats'
import { ProgressCharts } from '@/components/dashboard/progress/progress-charts'
import { ActivityHeatmap } from '@/components/dashboard/progress/activity-heatmap'
import { getSubjectProgress, getActivityHeatmapData } from '@/lib/actions/database'

export default async function ProgressPage() {
  const [subjectProgress, heatmapData] = await Promise.all([
    getSubjectProgress(),
    getActivityHeatmapData(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Progress</h1>
        <p className="text-muted-foreground mt-2">Track your learning journey and achievements.</p>
      </div>

      <ProgressStats />

      <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
        <ProgressCharts data={subjectProgress} />
        <ActivityHeatmap data={heatmapData} />
      </div>
    </div>
  )
}
