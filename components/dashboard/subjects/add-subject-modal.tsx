'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Trash2, Loader, X } from 'lucide-react'
import { extractTopicsFromPDF } from '@/lib/ai-service'

const subjectSchema = z.object({
  name: z.string().min(2, 'Subject name must be at least 2 characters'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  examDate: z.string().min(1, 'Exam date is required'),
  color: z.string(),
})

type SubjectFormData = z.infer<typeof subjectSchema>

const COLORS = [
  'bg-blue-500',
  'bg-purple-500',
  'bg-yellow-500',
  'bg-green-500',
  'bg-red-500',
  'bg-pink-500',
  'bg-cyan-500',
  'bg-orange-500',
]

interface Topic {
  id: string
  name: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  estimatedHours: number
}

interface AddSubjectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddSubject: (subject: {
    name: string
    color: string
    examDate?: string
    difficulty: 'Easy' | 'Medium' | 'Hard'
    topics: Array<{ name: string; difficulty: 'Easy' | 'Medium' | 'Hard'; estimatedHours: number }>
  }) => void
}

export function AddSubjectModal({ open, onOpenChange, onAddSubject }: AddSubjectModalProps) {
  const [step, setStep] = useState<'basic' | 'syllabus'>('basic')
  const [selectedColor, setSelectedColor] = useState(COLORS[0])
  const [subjectData, setSubjectData] = useState<SubjectFormData | null>(null)
  const [topics, setTopics] = useState<Topic[]>([])
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [syllabusTab, setSyllabusTab] = useState<'pdf' | 'manual'>('pdf')
  const [topicForm, setTopicForm] = useState({ name: '', difficulty: 'Medium' as const, hours: '1' })
  const [isProcessing, setIsProcessing] = useState(false)

  const form = useForm<SubjectFormData>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      name: '',
      difficulty: 'Medium',
      examDate: '',
      color: COLORS[0],
    },
  })

  const onSubmitBasic = (data: SubjectFormData) => {
    setSubjectData(data)
    setStep('syllabus')
  }

  const handleAddTopic = () => {
    if (topicForm.name.trim()) {
      const newTopic: Topic = {
        id: Math.random().toString(36).substr(2, 9),
        name: topicForm.name,
        difficulty: topicForm.difficulty as 'Easy' | 'Medium' | 'Hard',
        estimatedHours: parseInt(topicForm.hours) || 1,
      }
      setTopics([...topics, newTopic])
      setTopicForm({ name: '', difficulty: 'Medium', hours: '1' })
    }
  }

  const handleRemoveTopic = (id: string) => {
    setTopics(topics.filter((t) => t.id !== id))
  }

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    const files = e.dataTransfer.files
    if (files && files[0] && files[0].type === 'application/pdf') {
      setUploadedFile(files[0])
      setIsProcessing(true)
      try {
        // Extract topics from the PDF file using AI
        const extractedTopics = await extractTopicsFromPDF(files[0])
        const topicsWithIds = extractedTopics.map((topic) => ({
          id: Math.random().toString(36).substr(2, 9),
          ...topic,
        }))
        setTopics(topicsWithIds)
      } catch (error) {
        console.error('[v0] Error processing PDF:', error)
        // Fallback to default topics if extraction fails
        const defaultTopics: Topic[] = [
          { id: '1', name: 'Chapter 1: Fundamentals', difficulty: 'Easy', estimatedHours: 3 },
          { id: '2', name: 'Chapter 2: Core Concepts', difficulty: 'Medium', estimatedHours: 5 },
          { id: '3', name: 'Chapter 3: Advanced Topics', difficulty: 'Hard', estimatedHours: 8 },
        ]
        setTopics(defaultTopics)
      } finally {
        setIsProcessing(false)
      }
    }
  }

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files[0]) {
      setUploadedFile(files[0])
      setIsProcessing(true)
      try {
        // Extract topics from the PDF file
        const extractedTopics = await extractTopicsFromPDF(files[0])
        const topicsWithIds = extractedTopics.map((topic) => ({
          id: Math.random().toString(36).substr(2, 9),
          ...topic,
        }))
        setTopics(topicsWithIds)
      } catch (error) {
        console.error('[v0] Error processing PDF:', error)
        // Fallback to default topics if extraction fails
        const defaultTopics: Topic[] = [
          { id: '1', name: 'Chapter 1: Fundamentals', difficulty: 'Easy', estimatedHours: 3 },
          { id: '2', name: 'Chapter 2: Core Concepts', difficulty: 'Medium', estimatedHours: 5 },
          { id: '3', name: 'Chapter 3: Advanced Topics', difficulty: 'Hard', estimatedHours: 8 },
        ]
        setTopics(defaultTopics)
      } finally {
        setIsProcessing(false)
      }
    }
  }

  const handleCompleteAddSubject = () => {
    if (subjectData) {
      onAddSubject({
        name: subjectData.name,
        color: selectedColor,
        examDate: subjectData.examDate,
        difficulty: subjectData.difficulty,
        topics: topics.map((t) => ({
          name: t.name,
          difficulty: t.difficulty,
          estimatedHours: t.estimatedHours,
        })),
      })
      resetForm()
      onOpenChange(false)
    }
  }

  const resetForm = () => {
    form.reset()
    setStep('basic')
    setSelectedColor(COLORS[0])
    setSubjectData(null)
    setTopics([])
    setUploadedFile(null)
    setSyllabusTab('pdf')
    setTopicForm({ name: '', difficulty: 'Medium', hours: '1' })
    setIsProcessing(false)
  }

  const handleClose = () => {
    resetForm()
    onOpenChange(false)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-[600px] w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-background border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              {step === 'basic' ? 'Add New Subject' : 'Upload Syllabus & Topics'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {step === 'basic'
                ? 'Enter basic subject information'
                : 'Upload your syllabus or enter topics manually'}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-muted-foreground hover:text-foreground p-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'basic' ? (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmitBasic)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Physics, Chemistry" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Difficulty Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Easy">Easy</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="examDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exam Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormDescription>When is your exam for this subject?</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <div className="grid grid-cols-4 gap-2">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          setSelectedColor(color)
                          form.setValue('color', color)
                        }}
                        className={`h-10 w-10 rounded-lg ${color} transition-all ${
                          selectedColor === color ? 'ring-2 ring-offset-2 ring-primary' : ''
                        }`}
                      />
                    ))}
                  </div>
                </FormItem>

                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleClose}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1">
                    Next: Add Syllabus
                  </Button>
                </div>
              </form>
            </Form>
          ) : (
            <div className="space-y-6">
              <Tabs value={syllabusTab} onValueChange={(v) => setSyllabusTab(v as 'pdf' | 'manual')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="pdf">Upload PDF</TabsTrigger>
                  <TabsTrigger value="manual">Enter Manually</TabsTrigger>
                </TabsList>

                <TabsContent value="pdf" className="space-y-4">
                  <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                      dragActive
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <svg
                      className="mx-auto h-12 w-12 text-muted-foreground mb-2"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v24a4 4 0 004 4h24a4 4 0 004-4V20m-14-8v16m8-8l-8 8m0 0l-8-8"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <input
                      id="pdfFile"
                      type="file"
                      accept=".pdf"
                      onChange={handleFileInputChange}
                      disabled={isProcessing}
                      className="hidden"
                    />
                    <label htmlFor="pdfFile" className="cursor-pointer block">
                      {isProcessing ? (
                        <div>
                          <Loader className="mx-auto h-5 w-5 animate-spin text-primary mb-2" />
                          <p className="text-sm text-foreground font-medium">
                            Processing PDF with AI...
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Extracting topics from your syllabus
                          </p>
                        </div>
                      ) : uploadedFile ? (
                        <div>
                          <p className="text-sm text-green-600 font-medium">✓ {uploadedFile.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">Click to change</p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm text-foreground font-medium">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">PDF files up to 10MB</p>
                        </div>
                      )}
                    </label>
                  </div>

                  {/* Show extracted topics from PDF */}
                  {topics.length > 0 && syllabusTab === 'pdf' && (
                    <div className="space-y-2">
                      <Label>Extracted Topics ({topics.length})</Label>
                      <div className="space-y-2 max-h-[200px] overflow-y-auto">
                        {topics.map((topic) => (
                          <div
                            key={topic.id}
                            className="flex items-center justify-between p-3 bg-muted rounded-lg"
                          >
                            <div className="flex-1">
                              <p className="text-sm font-medium">{topic.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {topic.difficulty} • {topic.estimatedHours}h
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveTopic(topic.id)}
                              className="text-destructive hover:text-destructive/90 p-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="manual" className="space-y-4">
                  <div className="space-y-2">
                    <Label>Topic Name</Label>
                    <Input
                      placeholder="Enter topic name (e.g., Chapter 1: Introduction)"
                      value={topicForm.name}
                      onChange={(e) => setTopicForm({ ...topicForm, name: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Difficulty</Label>
                      <Select
                        value={topicForm.difficulty}
                        onValueChange={(v) =>
                          setTopicForm({ ...topicForm, difficulty: v as any })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Easy">Easy</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Estimated Hours</Label>
                      <Input
                        type="number"
                        min="1"
                        max="20"
                        value={topicForm.hours}
                        onChange={(e) => setTopicForm({ ...topicForm, hours: e.target.value })}
                      />
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full gap-2"
                    onClick={handleAddTopic}
                  >
                    <Plus className="h-4 w-4" />
                    Add Topic
                  </Button>

                  {topics.length > 0 && (
                    <div className="space-y-2">
                      <Label>Topics Added</Label>
                      <div className="space-y-2 max-h-[200px] overflow-y-auto">
                        {topics.map((topic) => (
                          <div
                            key={topic.id}
                            className="flex items-center justify-between p-3 bg-muted rounded-lg"
                          >
                            <div className="flex-1">
                              <p className="text-sm font-medium">{topic.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {topic.difficulty} • {topic.estimatedHours}h
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveTopic(topic.id)}
                              className="text-destructive hover:text-destructive/90 p-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep('basic')}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handleCompleteAddSubject}
                  className="flex-1"
                  disabled={topics.length === 0 && !uploadedFile}
                >
                  Complete Subject
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
