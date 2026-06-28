'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertCircle, Loader, Plus, Trash2, Upload } from 'lucide-react'
import { Topic } from '@/lib/study-plan-types'
import { extractTopicsFromPDF } from '@/lib/ai-service'

interface SyllabusTabsProps {
  onSubjectsExtracted: (topics: Topic[], subjectName: string) => void
  onTopicsAdded: (topics: Topic[], subjectName: string) => void
}

export function SyllabusTabs({ onSubjectsExtracted, onTopicsAdded }: SyllabusTabsProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<string>('')
  const [dragActive, setDragActive] = useState(false)
  const [topics, setTopics] = useState<Topic[]>([])
  const [currentSubject, setCurrentSubject] = useState('')
  const [newTopic, setNewTopic] = useState({ name: '', difficulty: 'Medium' as const, hours: 2 })
  const [subjects, setSubjects] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files[0]?.type === 'application/pdf') {
      handlePDFUpload(files[0])
    }
  }

  const handlePDFUpload = async (file: File) => {
    console.log('[v0] Starting PDF upload:', file.name, 'Size:', file.size)
    setIsLoading(true)
    setUploadedFile(file.name)
    setError(null)

    try {
      // Extract topics using AI service
      console.log('[v0] Calling extractTopicsFromPDF...')
      const extractedTopics = await extractTopicsFromPDF(file)
      console.log('[v0] Extracted topics:', extractedTopics)
      
      if (!extractedTopics || extractedTopics.length === 0) {
        throw new Error('No topics could be extracted from the PDF')
      }
      
      // Convert to Topic format with IDs
      const formattedTopics: Topic[] = extractedTopics.map((t, index) => ({
        id: `topic-${Date.now()}-${index}`,
        name: t.name,
        difficulty: t.difficulty,
        estimatedHours: t.estimatedHours,
        subjectName: file.name.replace('.pdf', '').replace(/_/g, ' '),
      }))

      const subjectName = file.name.replace('.pdf', '').replace(/_/g, ' ')
      console.log('[v0] Formatted topics:', formattedTopics.length, 'Subject:', subjectName)
      setTopics(formattedTopics)
      setCurrentSubject(subjectName)
      onSubjectsExtracted(formattedTopics, subjectName)
    } catch (err) {
      console.error('[v0] PDF upload error:', err)
      setError(err instanceof Error ? err.message : 'Failed to extract topics from PDF. Please try again or add topics manually.')
      setUploadedFile('')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddTopic = () => {
    if (!newTopic.name || !currentSubject) return

    const topic: Topic = {
      id: Date.now().toString(),
      name: newTopic.name,
      difficulty: newTopic.difficulty,
      estimatedHours: newTopic.hours,
      subjectName: currentSubject,
    }

    setTopics([...topics, topic])
    setNewTopic({ name: '', difficulty: 'Medium', hours: 2 })
  }

  const handleRemoveTopic = (id: string) => {
    setTopics(topics.filter((t) => t.id !== id))
  }

  const handleAddSubject = () => {
    const newSubject = `Subject ${subjects.length + 1}`
    setSubjects([...subjects, newSubject])
    setCurrentSubject(newSubject)
  }

  const handleSubmit = () => {
    if (topics.length === 0) return
    onTopicsAdded(topics, currentSubject)
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload">Upload PDF</TabsTrigger>
          <TabsTrigger value="manual">Manual Entry</TabsTrigger>
        </TabsList>

        {/* PDF Upload Tab */}
        <TabsContent value="upload" className="space-y-4">
          {error && (
            <Card className="p-4 bg-red-50 border-red-200">
              <div className="flex items-center gap-2 text-red-700">
                <AlertCircle className="w-4 h-4" />
                <p className="text-sm">{error}</p>
              </div>
            </Card>
          )}

          {isLoading ? (
            <Card className="p-12 border-2 border-primary/20 flex flex-col items-center justify-center gap-4">
              <Loader className="w-8 h-8 text-primary animate-spin" />
              <div className="text-center">
                <p className="font-medium text-foreground">
                  AI is reading your syllabus...
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Extracting topics and estimating study hours
                </p>
              </div>
            </Card>
          ) : uploadedFile && topics.length > 0 ? (
            <Card className="p-6 bg-green-50 border-2 border-green-200">
              <p className="text-green-700 font-medium">
                {uploadedFile} uploaded and parsed successfully
              </p>
              <p className="text-green-600 text-sm mt-1">
                Found {topics.length} topics
              </p>
            </Card>
          ) : (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => document.getElementById('pdf-input')?.click()}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                dragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <Upload className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm font-medium">
                Drag and drop your syllabus PDF here
              </p>
              <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    console.log('[v0] File selected via input:', file.name)
                    handlePDFUpload(file)
                  }
                }}
                className="hidden"
                id="pdf-input"
              />
              <div className="mt-4">
                <Button type="button" variant="outline" onClick={(e) => e.stopPropagation()}>
                  <label htmlFor="pdf-input" className="cursor-pointer">
                    Choose File
                  </label>
                </Button>
              </div>
            </div>
          )}

          {topics.length > 0 && (
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Extracted Topics</h3>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Topic</TableHead>
                      <TableHead>Difficulty</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topics.map((topic) => (
                      <TableRow key={topic.id}>
                        <TableCell>{topic.name}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            topic.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                            topic.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {topic.difficulty}
                          </span>
                        </TableCell>
                        <TableCell>{topic.estimatedHours}h</TableCell>
                        <TableCell>
                          <button
                            onClick={() => handleRemoveTopic(topic.id)}
                            className="text-destructive hover:text-destructive/80"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </TabsContent>

        {/* Manual Entry Tab */}
        <TabsContent value="manual" className="space-y-4">
          <div className="space-y-4">
            {/* Subject Selection */}
            <div className="space-y-2">
              <Label>Subject</Label>
              <div className="flex gap-2">
                <Select value={currentSubject} onValueChange={setCurrentSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subj) => (
                      <SelectItem key={subj} value={subj}>
                        {subj}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleAddSubject} variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Subject
                </Button>
              </div>
            </div>

            {/* Add Topic Form */}
            {currentSubject && (
              <Card className="p-4">
                <h3 className="font-semibold mb-4">Add Topics to {currentSubject}</h3>
                <div className="space-y-3">
                  <div>
                    <Label>Topic Name</Label>
                    <Input
                      placeholder="e.g., Chapter 1: Fundamentals"
                      value={newTopic.name}
                      onChange={(e) =>
                        setNewTopic({ ...newTopic, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Difficulty</Label>
                      <Select
                        value={newTopic.difficulty}
                        onValueChange={(val: any) =>
                          setNewTopic({ ...newTopic, difficulty: val })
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
                    <div>
                      <Label>Estimated Hours</Label>
                      <Input
                        type="number"
                        min="1"
                        max="20"
                        value={newTopic.hours}
                        onChange={(e) =>
                          setNewTopic({
                            ...newTopic,
                            hours: parseInt(e.target.value) || 1,
                          })
                        }
                      />
                    </div>
                  </div>
                  <Button onClick={handleAddTopic} className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Topic
                  </Button>
                </div>
              </Card>
            )}

            {/* Topics List */}
            {topics.length > 0 && (
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Topics</h3>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Topic</TableHead>
                        <TableHead>Difficulty</TableHead>
                        <TableHead>Hours</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {topics.map((topic) => (
                        <TableRow key={topic.id}>
                          <TableCell>{topic.name}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              topic.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                              topic.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {topic.difficulty}
                            </span>
                          </TableCell>
                          <TableCell>{topic.estimatedHours}h</TableCell>
                          <TableCell>
                            <button
                              onClick={() => handleRemoveTopic(topic.id)}
                              className="text-destructive hover:text-destructive/80"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      {topics.length > 0 && (
        <div className="flex gap-3 justify-end">
          <Button variant="outline">Back</Button>
          <Button onClick={handleSubmit}>
            Continue with {topics.length} Topic{topics.length !== 1 ? 's' : ''}
          </Button>
        </div>
      )}
    </div>
  )
}
