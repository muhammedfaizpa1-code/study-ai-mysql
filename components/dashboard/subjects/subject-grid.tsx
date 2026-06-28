'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { SubjectCard } from './subject-card'
import { SubjectDetailModal } from './subject-detail-modal'
import { AddSubjectModal } from './add-subject-modal'
import { Plus, Loader2 } from 'lucide-react'
import { useSubscription } from '@/lib/subscription-context'
import { SubjectLimitModal } from '@/components/subscription/subject-limit-modal'
import { SubjectCounter } from '@/components/subscription/subject-counter'
import {
  getSubjects,
  getTopicsBySubject,
  createSubject as createSubjectAction,
  deleteSubject as deleteSubjectAction,
  createTopic,
} from '@/lib/actions/database'
import type { Subject as DBSubject } from '@/lib/types/database'

// Map database subject to UI subject format
interface UISubject {
  id: string
  name: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  examDate: string | null
  progress: number
  topics: string[]
  color: string
}

function mapDbToUi(dbSubject: DBSubject): UISubject {
  return {
    id: dbSubject.id,
    name: dbSubject.name,
    difficulty: dbSubject.priority <= 2 ? 'Easy' : dbSubject.priority <= 3 ? 'Medium' : 'Hard',
    examDate: dbSubject.exam_date,
    progress: dbSubject.progress_percentage,
    topics: [],
    color: dbSubject.color,
  }
}

export function SubjectGrid() {
  const [subjects, setSubjects] = useState<UISubject[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSubject, setSelectedSubject] = useState<UISubject | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [showLimitModal, setShowLimitModal] = useState(false)
  const { userTier, addSubject } = useSubscription()
  const limit = userTier === 'free' ? 2 : Infinity
  const hasReachedLimit = userTier === 'free' && subjects.length >= limit

  useEffect(() => {
    fetchSubjects()
  }, [])

  async function fetchSubjects() {
    try {
      const subjectList = await getSubjects()
      const uiSubjects = await Promise.all(
        (subjectList || []).map(async (subject: DBSubject) => {
          const topics = await getTopicsBySubject(subject.id)
          return {
            ...mapDbToUi(subject),
            topics: topics.map((t) => t.name),
          }
        })
      )
      setSubjects(uiSubjects)
    } catch (error) {
      console.error('Error fetching subjects:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubjectClick = (subject: UISubject) => {
    setSelectedSubject(subject)
    setIsDetailModalOpen(true)
  }

  const handleDeleteSubject = async (id: string) => {
    try {
      await deleteSubjectAction(id)
      setSubjects(subjects.filter((s) => s.id !== id))
    } catch (error) {
      console.error('Error deleting subject:', error)
    }
  }

  const handleProgressUpdate = (subjectId: string, progress: number) => {
    setSubjects(subjects.map(s => 
      s.id === subjectId ? { ...s, progress } : s
    ))
  }

  const handleAddButtonClick = () => {
    if (hasReachedLimit) {
      setShowLimitModal(true)
      return
    }
    setIsAddModalOpen(true)
  }

  const handleAddSubject = async (newSubject: {
    name: string
    color: string
    examDate?: string
    difficulty: 'Easy' | 'Medium' | 'Hard'
    topics: Array<{ name: string; difficulty: 'Easy' | 'Medium' | 'Hard'; estimatedHours: number }>
  }) => {
    const added = addSubject()
    if (added) {
      try {
        // Create the subject first
        const created = await createSubjectAction({
          name: newSubject.name,
          color: newSubject.color,
          exam_date: newSubject.examDate || null,
          priority: newSubject.difficulty === 'Easy' ? 1 : newSubject.difficulty === 'Medium' ? 3 : 5,
        })
        
        // Create topics for this subject
        const topicNames: string[] = []
        for (let i = 0; i < newSubject.topics.length; i++) {
          const topic = newSubject.topics[i]
          await createTopic({
            subject_id: created.id,
            name: topic.name,
            difficulty: topic.difficulty.toLowerCase() as 'easy' | 'medium' | 'hard',
            estimated_hours: topic.estimatedHours,
            order_index: i,
          })
          topicNames.push(topic.name)
        }
        
        // Update local state with the new subject including topics
        const uiSubject: UISubject = {
          ...mapDbToUi(created),
          topics: topicNames,
        }
        setSubjects([uiSubject, ...subjects])
        setIsAddModalOpen(false)
      } catch (error) {
        console.error('Error creating subject:', error)
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4">
        <SubjectCounter />

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">My Subjects</h2>
          <Button
            size="sm"
            className="gap-2"
            onClick={handleAddButtonClick}
            disabled={hasReachedLimit && userTier === 'free'}
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </Button>
        </div>

        {subjects.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No subjects added yet</p>
            <Button onClick={handleAddButtonClick}>Add Your First Subject</Button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                onClick={() => handleSubjectClick(subject)}
                onDelete={handleDeleteSubject}
              />
            ))}
          </div>
        )}
      </div>

      <SubjectDetailModal
        subject={selectedSubject}
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        onProgressUpdate={handleProgressUpdate}
      />

      <AddSubjectModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onAddSubject={handleAddSubject}
      />

      <SubjectLimitModal open={showLimitModal} onOpenChange={setShowLimitModal} />
    </>
  )
}
