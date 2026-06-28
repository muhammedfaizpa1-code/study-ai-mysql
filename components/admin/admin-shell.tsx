'use client'

import { AdminSidebarNav } from '@/components/admin/sidebar-nav'
import { AdminTopBar } from '@/components/admin/top-bar'

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-slate-50">
      <aside className="w-16 bg-slate-900 flex-shrink-0">
        <AdminSidebarNav />
      </aside>
      <div className="flex flex-1 flex-col">
        <AdminTopBar />
        <main className="flex-1 overflow-auto">
          <div className="px-6 py-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
