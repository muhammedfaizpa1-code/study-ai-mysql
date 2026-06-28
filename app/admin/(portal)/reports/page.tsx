import { ReportsPage } from '@/components/admin/reports/reports-generator'
import { AdminBreadcrumb } from '@/components/admin/breadcrumb'

export const metadata = {
  title: 'Reports | Admin Portal | StudyAI',
  description: 'Generate and download admin reports',
}

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <AdminBreadcrumb items={[{ label: 'Reports' }]} />
        <h1 className="text-3xl font-bold text-slate-900 mt-4 mb-2">Reports</h1>
        <p className="text-slate-600">Generate custom reports and export data</p>
      </div>

      <ReportsPage />
    </div>
  )
}
