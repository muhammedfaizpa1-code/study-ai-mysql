'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useStudyPlanner } from '@/components/study-planner/study-planner-context'

export default function PreferencesPage() {
  const router = useRouter()
  const { state, updateSubject, setCurrentStep } = useStudyPlanner()
  const [dailyHours, setDailyHours] = useState<{ [key: string]: number }>({})
  const [sessionLengths, setSessionLengths] = useState<{ [key: string]: number }>({})
  const [examDates, setExamDates] = useState<{ [key: string]: string }>({})

  if (!state.subjects || state.subjects.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No subjects added. Please start from the beginning.</p>
        <Button onClick={() => router.push('/dashboard/study-planner')}>
          Start Over
        </Button>
      </div>
    )
  }

  const handleContinue = () => {
    // Update all subjects with preferences
    state.subjects.forEach((subject) => {
      updateSubject({
        ...subject,
        examDate: examDates[subject.id] || subject.examDate,
        dailyStudyHours: dailyHours[subject.id] || subject.dailyStudyHours,
        sessionLength: sessionLengths[subject.id] || subject.sessionLength,
      })
    })

    setCurrentStep(3)
    router.push('/dashboard/study-planner/generating')
  }

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary text-secondary-foreground font-semibold">
          ✓
        </div>
        <span className="text-sm font-medium">Upload Syllabus</span>
        <div className="flex-1 h-0.5 bg-primary mx-4" />
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
          2
        </div>
        <span className="text-sm font-medium">Setup Preferences</span>
      </div>

      {/* Preferences Form */}
      <Card className="p-8">
        <h2 className="text-2xl font-bold mb-6">Exam & Study Settings</h2>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead>Exam Date</TableHead>
                <TableHead>Daily Hours</TableHead>
                <TableHead>Session Length</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.subjects.map((subject) => (
                <TableRow key={subject.id}>
                  <TableCell className="font-medium">{subject.name}</TableCell>
                  <TableCell>
                    <Input
                      type="date"
                      value={examDates[subject.id] || ''}
                      onChange={(e) =>
                        setExamDates({ ...examDates, [subject.id]: e.target.value })
                      }
                      className="w-40"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-4 w-48">
                      <Slider
                        min={1}
                        max={8}
                        step={1}
                        value={[dailyHours[subject.id] || 4]}
                        onValueChange={(val) =>
                          setDailyHours({ ...dailyHours, [subject.id]: val[0] })
                        }
                        className="flex-1"
                      />
                      <span className="font-semibold w-12">
                        {dailyHours[subject.id] || 4} hrs
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={String(sessionLengths[subject.id] || 60)}
                      onValueChange={(val) =>
                        setSessionLengths({
                          ...sessionLengths,
                          [subject.id]: parseInt(val),
                        })
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 min</SelectItem>
                        <SelectItem value="45">45 min</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="90">1.5 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-8 flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => router.push('/dashboard/study-planner')}
          >
            Back
          </Button>
          <Button onClick={handleContinue} disabled={!examDates[state.subjects[0]?.id]}>
            Generate Study Plan
          </Button>
        </div>
      </Card>
    </div>
  )
}
