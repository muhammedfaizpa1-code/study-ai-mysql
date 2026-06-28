import { StudentsTable } from '@/components/admin/users/students-table'
import { AdminBreadcrumb } from '@/components/admin/breadcrumb'
import { getAdminStudents } from '@/lib/actions/database'

export const metadata = {
  title: 'User Management | Admin Portal | StudyAI',
  description: 'Manage StudyAI users and their subscriptions',
}

export default async function UsersPage() {
  const students = await getAdminStudents()
  
  return (
    <div className="space-y-6">
      <div>
        <AdminBreadcrumb items={[{ label: 'User Management' }]} />
        <h1 className="text-3xl font-bold text-slate-900 mt-4 mb-2">User Management</h1>
        <p className="text-slate-600">View and manage all registered students</p>
      </div>

      <StudentsTable initialStudents={students} />
    </div>
  )
}
