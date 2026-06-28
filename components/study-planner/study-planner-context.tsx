'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'
import { Subject, StudyPlan, StudyPlannerState } from '@/lib/study-plan-types'

interface StudyPlannerContextType {
  state: StudyPlannerState
  setSubjects: (subjects: Subject[]) => void
  setCurrentStep: (step: number) => void
  setPdfContent: (content: string) => void
  setStudyPlan: (plan: StudyPlan) => void
  setIsGenerating: (generating: boolean) => void
  addTopic: (subject: string, topic: any) => void
  removeTopic: (subjectId: string, topicId: string) => void
  updateSubject: (subject: Subject) => void
  reset: () => void
}

const StudyPlannerContext = createContext<StudyPlannerContextType | undefined>(undefined)

const initialState: StudyPlannerState = {
  subjects: [],
  preferences: [],
  currentStep: 1,
  pdfContent: '',
  studyPlan: null,
  isGenerating: false,
}

export function StudyPlannerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StudyPlannerState>(initialState)

  const setSubjects = (subjects: Subject[]) => {
    setState((prev) => ({ ...prev, subjects }))
  }

  const setCurrentStep = (step: number) => {
    setState((prev) => ({ ...prev, currentStep: step }))
  }

  const setPdfContent = (content: string) => {
    setState((prev) => ({ ...prev, pdfContent: content }))
  }

  const setStudyPlan = (plan: StudyPlan) => {
    setState((prev) => ({ ...prev, studyPlan: plan }))
  }

  const setIsGenerating = (generating: boolean) => {
    setState((prev) => ({ ...prev, isGenerating: generating }))
  }

  const addTopic = (subjectId: string, topic: any) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId ? { ...s, topics: [...s.topics, topic] } : s
      ),
    }))
  }

  const removeTopic = (subjectId: string, topicId: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? { ...s, topics: s.topics.filter((t) => t.id !== topicId) }
          : s
      ),
    }))
  }

  const updateSubject = (subject: Subject) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === subject.id ? subject : s)),
    }))
  }

  const reset = () => {
    setState(initialState)
  }

  return (
    <StudyPlannerContext.Provider
      value={{
        state,
        setSubjects,
        setCurrentStep,
        setPdfContent,
        setStudyPlan,
        setIsGenerating,
        addTopic,
        removeTopic,
        updateSubject,
        reset,
      }}
    >
      {children}
    </StudyPlannerContext.Provider>
  )
}

export function useStudyPlanner() {
  const context = useContext(StudyPlannerContext)
  if (!context) {
    throw new Error('useStudyPlanner must be used within StudyPlannerProvider')
  }
  return context
}
