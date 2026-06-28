import { QuickStats } from '@/components/dashboard/main-dashboard/quick-stats'
import { StudyPlanSummary } from '@/components/dashboard/main-dashboard/study-plan-summary'
import { ActivityFeed } from '@/components/dashboard/main-dashboard/activity-feed'
import { FreeUserBanner } from '@/components/subscription/free-user-banner'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <FreeUserBanner />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome back! Here's your study progress.</p>
      </div>

      <QuickStats />

      <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
        <StudyPlanSummary />
        <ActivityFeed />
      </div>
    </div>
  )
}
