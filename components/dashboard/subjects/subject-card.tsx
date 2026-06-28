'use client'

import { useState } from 'react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { BookOpen, Trash2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export interface Subject {
  id: string
  name: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  examDate: string | null
  progress: number
  topics: string[]
  color: string
}

interface SubjectCardProps {
  subject: Subject
  onClick?: () => void
  onDelete?: (id: string) => void
}

const difficultyColors = {
  Easy: 'bg-green-100 text-green-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  Hard: 'bg-red-100 text-red-800',
}

function getExamDateText(examDate: string | null): string {
  if (!examDate) return 'No exam date set'
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const exam = new Date(examDate)
  exam.setHours(0, 0, 0, 0)
  
  const diffTime = exam.getTime() - today.getTime()
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) {
    const absDays = Math.abs(diffDays)
    return `Exam was ${absDays} day${absDays !== 1 ? 's' : ''} ago`
  } else if (diffDays === 0) {
    return 'Exam is today!'
  } else if (diffDays === 1) {
    return 'Exam is tomorrow'
  } else {
    return `Exam in ${diffDays} days`
  }
}

export function SubjectCard({ subject, onClick, onDelete }: SubjectCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onDelete) {
      setIsDeleting(true)
      await onDelete(subject.id)
      setIsDeleting(false)
    }
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer" onClick={onClick}>
      <div className={`h-2 w-full`} style={{ backgroundColor: subject.color.startsWith('bg-') ? undefined : subject.color }} />
      {subject.color.startsWith('bg-') && <div className={`h-2 w-full ${subject.color} -mt-2`} />}
      <CardContent className="pt-4 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-semibold">{subject.name}</h3>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {getExamDateText(subject.examDate)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={difficultyColors[subject.difficulty]}>
              {subject.difficulty}
            </Badge>
            {onDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Subject</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete &quot;{subject.name}&quot;? This will also remove all associated topics, study plans, and progress data. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-semibold">{subject.progress}%</span>
          </div>
          <Progress value={subject.progress} className="h-2" />
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Topics ({subject.topics.length})</p>
          <div className="flex flex-wrap gap-1">
            {subject.topics.slice(0, 3).map((topic, index) => (
              <Badge key={`${subject.id}-${topic}-${index}`} variant="secondary" className="text-xs">
                {topic}
              </Badge>
            ))}
            {subject.topics.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{subject.topics.length - 3}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <Button size="sm" variant="outline" className="w-full">
          View Details
        </Button>
      </CardFooter>
    </Card>
  )
}
