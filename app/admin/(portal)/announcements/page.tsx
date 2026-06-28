import { AnnouncementsPage } from '@/components/admin/announcements/announcements-page'
import { AdminBreadcrumb } from '@/components/admin/breadcrumb'
import { getAdminAnnouncements, getSupportQueries } from '@/lib/actions/database'

export const metadata = {
  title: 'Announcements & Support | Admin Portal | StudyAI',
  description: 'Send announcements and manage support queries',
}

export default async function AdminAnnouncementsPage() {
  const [announcements, supportQueries] = await Promise.all([
    getAdminAnnouncements(),
    getSupportQueries(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <AdminBreadcrumb items={[{ label: 'Announcements' }]} />
        <h1 className="text-3xl font-bold text-slate-900 mt-4 mb-2">Announcements & Support</h1>
        <p className="text-slate-600">Communicate with students and manage support requests</p>
      </div>

      <AnnouncementsPage announcements={announcements} supportQueries={supportQueries} />
    </div>
  )
}
