import { DashboardStats } from '@/components/admin/dashboard/stats-cards'
import { SystemHealth } from '@/components/admin/dashboard/system-health'
import { ActivityLog } from '@/components/admin/dashboard/activity-log'
import { getAdminActivityLog, getAdminStats } from '@/lib/actions/database'

export const metadata = {
  title: 'Dashboard | Admin Portal | StudyAI',
  description: 'Admin dashboard for StudyAI management',
}

export default async function AdminDashboard() {
  const [activities, stats] = await Promise.all([
    getAdminActivityLog(10),
    getAdminStats(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
        <p className="text-slate-600">Welcome back to the StudyAI Admin Panel</p>
      </div>

      <DashboardStats stats={stats} />
      <SystemHealth />
      <ActivityLog activities={activities} />
    </div>
  )
}
