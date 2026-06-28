'use client'

import { SubjectGrid } from '@/components/dashboard/subjects/subject-grid'
import { FreeUserBanner } from '@/components/subscription/free-user-banner'

export default function SubjectsPage() {
  return (
    <div className="space-y-6">
      <FreeUserBanner />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Subjects</h1>
        <p className="text-muted-foreground mt-2">Manage your courses and track your progress.</p>
      </div>

      <SubjectGrid />
    </div>
  )
}
