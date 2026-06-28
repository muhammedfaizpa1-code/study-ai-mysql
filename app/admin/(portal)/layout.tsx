import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth/session'
import { AdminShell } from '@/components/admin/admin-shell'

export default async function AdminPortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session || session.role !== 'admin') {
    redirect('/login')
  }

  return <AdminShell>{children}</AdminShell>
}
