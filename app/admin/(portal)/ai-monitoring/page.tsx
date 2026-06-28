import { AIMonitoringPage } from '@/components/admin/ai-monitoring/ai-monitoring-page'
import { AdminBreadcrumb } from '@/components/admin/breadcrumb'
import { getAIMetrics } from '@/lib/actions/database'

export const metadata = {
  title: 'AI Monitoring | Admin Portal | StudyAI',
  description: 'Monitor AI plan generation and performance metrics',
}

export default async function AdminAIMonitoringPage() {
  const metrics = await getAIMetrics(20)

  return (
    <div className="space-y-6">
      <div>
        <AdminBreadcrumb items={[{ label: 'AI Monitoring' }]} />
        <h1 className="text-3xl font-bold text-slate-900 mt-4 mb-2">AI Monitoring</h1>
        <p className="text-slate-600">Track AI performance and generation metrics</p>
      </div>

      <AIMonitoringPage metrics={metrics} />
    </div>
  )
}
