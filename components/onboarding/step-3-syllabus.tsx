'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { extractTopicsFromPDF } from '@/lib/ai-service'
import { Loader, CheckCircle, AlertCircle } from 'lucide-react'

const step3Schema = z.object({
  syllabusTopics: z.string().optional(),
  pdfFile: z.any().optional(),
  skipSyllabus: z.boolean().optional(),
})

type Step3Data = z.infer<typeof step3Schema>

interface Step3SyllabusProps {
  onBack: () => void
  onComplete: (data: Step3Data & { extractedTopics?: any[] }) => void
  initialData?: Partial<Step3Data>
  isSubmitting?: boolean
}

export function Step3Syllabus({ onBack, onComplete, initialData, isSubmitting }: Step3SyllabusProps) {
  const [uploadedFileName, setUploadedFileName] = useState<string>('')
  const [dragActive, setDragActive] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [extractedTopics, setExtractedTopics] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<Step3Data>({
    resolver: zodResolver(step3Schema),
    defaultValues: {
      syllabusTopics: '',
      pdfFile: undefined,
      skipSyllabus: false,
      ...initialData,
    },
  })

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
    if (files && files[0]) {
      const file = files[0]
      if (file.type === 'application/pdf') {
        handlePDFUpload(file)
      }
    }
  }

  const handlePDFUpload = async (file: File) => {
    setIsProcessing(true)
    setError(null)
    setUploadedFileName(file.name)

    try {
      const topics = await extractTopicsFromPDF(file)
      setExtractedTopics(topics)
    } catch (err) {
      console.error('[v0] PDF extraction error:', err)
      setError('Failed to extract topics from PDF. You can still continue and add topics later.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files[0]) {
      handlePDFUpload(files[0])
    }
  }

  const onSubmit = (data: Step3Data) => {
    // If we have extracted topics from PDF, convert them to text format for syllabusTopics
    let syllabusTopics = data.syllabusTopics || ''
    
    if (extractedTopics.length > 0 && !syllabusTopics.trim()) {
      syllabusTopics = extractedTopics.map(t => t.name).join('\n')
    }
    
    onComplete({
      ...data,
      syllabusTopics,
      extractedTopics: extractedTopics.length > 0 ? extractedTopics : undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Syllabus Topics */}
      <div className="space-y-2">
        <Label htmlFor="syllabusTopics" className="text-sm font-medium">
          Enter Topics to Study (one per line)
        </Label>
        <Textarea
          id="syllabusTopics"
          placeholder="Chapter 1: Introduction&#10;Chapter 2: Basics&#10;Chapter 3: Advanced Concepts"
          {...register('syllabusTopics')}
          className="min-h-32"
        />
        <p className="text-xs text-muted-foreground">
          Enter the topics you need to study. You can always add more later.
        </p>
      </div>

      {/* PDF Upload */}
      <div className="space-y-2">
        <Label htmlFor="pdfFile" className="text-sm font-medium">
          Upload Syllabus PDF (optional)
        </Label>
        
        {error && (
          <Card className="p-3 bg-red-50 border-red-200">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          </Card>
        )}

        {isProcessing ? (
          <Card className="p-8 border-2 border-primary/20 flex flex-col items-center justify-center gap-3">
            <Loader className="w-8 h-8 text-primary animate-spin" />
            <div className="text-center">
              <p className="font-medium text-foreground">AI is analyzing your syllabus...</p>
              <p className="text-sm text-muted-foreground">Extracting topics and estimating study hours</p>
            </div>
          </Card>
        ) : extractedTopics.length > 0 ? (
          <Card className="p-4 bg-green-50 border-green-200">
            <div className="flex items-center gap-2 text-green-700 mb-3">
              <CheckCircle className="w-5 h-5" />
              <p className="font-medium">{uploadedFileName} processed successfully</p>
            </div>
            <p className="text-sm text-green-600 mb-3">Found {extractedTopics.length} topics:</p>
            <ul className="space-y-1 max-h-40 overflow-y-auto">
              {extractedTopics.map((topic, idx) => (
                <li key={idx} className="text-sm text-green-800 flex items-center gap-2">
                  <span className={`px-1.5 py-0.5 rounded text-xs ${
                    topic.difficulty === 'Easy' ? 'bg-green-200' :
                    topic.difficulty === 'Medium' ? 'bg-yellow-200' : 'bg-red-200'
                  }`}>
                    {topic.difficulty}
                  </span>
                  {topic.name} ({topic.estimatedHours}h)
                </li>
              ))}
            </ul>
          </Card>
        ) : (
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
              className="hidden"
            />
            <label htmlFor="pdfFile" className="cursor-pointer block">
              <div>
                <p className="text-sm text-foreground font-medium">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  PDF files up to 10MB - AI will extract topics automatically
                </p>
              </div>
            </label>
          </div>
        )}
      </div>

      {/* Skip Option */}
      <div className="flex items-start space-x-3 p-4 rounded-lg bg-secondary/30 border border-secondary">
        <input
          id="skip-syllabus"
          type="checkbox"
          {...register('skipSyllabus')}
          className="mt-1"
        />
        <label htmlFor="skip-syllabus" className="flex-1 cursor-pointer">
          <p className="text-sm font-medium text-foreground">
            I&apos;ll add topics later
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            You can always add your syllabus topics after completing onboarding
          </p>
        </label>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4 pt-6">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1" size="lg" disabled={isSubmitting}>
          Back
        </Button>
        <Button type="submit" className="flex-1" size="lg" disabled={isProcessing || isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Complete Onboarding'}
        </Button>
      </div>
    </form>
  )
}
