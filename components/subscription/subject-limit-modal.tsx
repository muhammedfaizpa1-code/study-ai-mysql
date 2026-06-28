'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useRouter } from 'next/navigation'

interface SubjectLimitModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SubjectLimitModal({ open, onOpenChange }: SubjectLimitModalProps) {
  const router = useRouter()

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Subject limit reached</AlertDialogTitle>
          <AlertDialogDescription>
            Free accounts can only add up to 2 subjects. Upgrade to Pro to add unlimited subjects
            and unlock AI-powered scheduling, adaptive rescheduling, predictive alerts, PDF
            syllabus upload, and more.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex gap-3 justify-end">
          <AlertDialogCancel>Maybe Later</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              router.push('/pricing')
              onOpenChange(false)
            }}
          >
            Upgrade to Pro
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}
