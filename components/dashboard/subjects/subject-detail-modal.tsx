'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Loader2 } from 'lucide-react'
import { getTopicsBySubject, toggleTopicCompletion } from '@/lib/actions/database'
import type { Topic } from '@/lib/types/database'

interface Subject {
  id: string
  name: string
  color: string
  topics: string[]
}

interface SubjectDetailModalProps {
  subject: Subject | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onProgressUpdate?: (subjectId: string, progress: number) => void
}

export function SubjectDetailModal({ subject, open, onOpenChange, onProgressUpdate }: SubjectDetailModalProps) {
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(false)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    if (open && subject) {
      fetchTopics()
    }
  }, [open, subject])

  async function fetchTopics() {
    if (!subject) return
    setLoading(true)
    try {
      const data = await getTopicsBySubject(subject.id)
      setTopics(data)
    } catch (error) {
      console.error('Error fetching topics:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleTopic = async (topicId: string) => {
    if (!subject || updating) return
    setUpdating(topicId)
    
    try {
      const topic = topics.find(t => t.id === topicId)
      const result = await toggleTopicCompletion(topicId, subject.id, topic?.estimated_hours)
      
      // Update local state
      setTopics(topics.map(t => 
        t.id === topicId ? { ...t, status: result.newStatus } : t
      ))
      
      // Notify parent of progress update
      if (onProgressUpdate) {
        onProgressUpdate(subject.id, result.progressPercentage)
      }
    } catch (error) {
      console.error('Error toggling topic:', error)
    } finally {
      setUpdating(null)
    }
  }

  if (!subject) return null

  const completedCount = topics.filter(t => t.status === 'completed').length
  const totalCount = topics.length
  const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div 
              className="h-3 w-3 rounded-full" 
              style={{ backgroundColor: subject.color.startsWith('bg-') ? undefined : subject.color }}
            />
            {subject.color.startsWith('bg-') && (
              <div className={`h-3 w-3 rounded-full ${subject.color} -ml-6`} />
            )}
            <div>
              <DialogTitle>{subject.name}</DialogTitle>
              <DialogDescription>Manage your syllabus topics</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Topic Completion</span>
              <span className="text-primary font-semibold">{progressPercentage}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : topics.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No topics added yet</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {topics.map((topic) => (
                <div 
                  key={topic.id} 
                  className="flex items-center gap-2 p-2 rounded hover:bg-muted transition-colors"
                >
                  <Checkbox
                    id={topic.id}
                    checked={topic.status === 'completed'}
                    onCheckedChange={() => handleToggleTopic(topic.id)}
                    disabled={updating === topic.id}
                  />
                  <label
                    htmlFor={topic.id}
                    className={`flex-1 text-sm cursor-pointer ${
                      topic.status === 'completed' ? 'text-muted-foreground line-through' : ''
                    }`}
                  >
                    {topic.name}
                  </label>
                  {updating === topic.id && (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
