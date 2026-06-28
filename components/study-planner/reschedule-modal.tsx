'use client'

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertTriangle } from 'lucide-react'

interface RescheduleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  missedSessions: number
  proposedChanges?: Array<{
    topic: string
    originalDate: string
    newDate: string
  }>
}

export function RescheduleModal({
  open,
  onOpenChange,
  missedSessions,
  proposedChanges = [],
}: RescheduleModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            Reschedule Study Plan
          </DialogTitle>
          <DialogDescription>
            You missed {missedSessions} study sessions this week. AI is recalculating your plan to keep you on track.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Before/After Comparison */}
          <div>
            <h3 className="font-semibold mb-4">Proposed Changes</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Topic</TableHead>
                    <TableHead>Original Date</TableHead>
                    <TableHead>New Date</TableHead>
                    <TableHead>Impact</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {proposedChanges.map((change, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{change.topic}</TableCell>
                      <TableCell>{change.originalDate}</TableCell>
                      <TableCell>{change.newDate}</TableCell>
                      <TableCell>
                        <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded">
                          Moved forward
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Info Alert */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              Your study sessions will be redistributed to ensure you can still meet your exam deadline. You may need to study longer on some days.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Keep Original Plan
            </Button>
            <Button onClick={() => onOpenChange(false)}>
              Accept New Schedule
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
