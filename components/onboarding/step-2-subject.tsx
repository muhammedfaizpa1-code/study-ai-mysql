'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

const step2Schema = z.object({
  subjectName: z.string().min(2, 'Subject name is required'),
  priority: z.enum(['low', 'medium', 'high']),
  examDate: z.string().min(1, 'Exam date is required'),
})

type Step2Data = z.infer<typeof step2Schema>

interface Step2SubjectProps {
  onBack: () => void
  onNext: (data: Step2Data) => void
  initialData?: Partial<Step2Data>
}

export function Step2Subject({ onBack, onNext, initialData }: Step2SubjectProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      subjectName: initialData?.subjectName || '',
      priority: initialData?.priority || 'medium',
      examDate: initialData?.examDate || '',
    },
  })

  const selectedPriority = watch('priority')

  // Calculate minimum date (today)
  const today = new Date().toISOString().split('T')[0]

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-8">
      {/* Subject Name */}
      <div className="space-y-2">
        <Label htmlFor="subjectName" className="text-sm font-medium">
          What subject do you want to study?
        </Label>
        <Input
          id="subjectName"
          placeholder="e.g., Biology, Physics, History"
          {...register('subjectName')}
          className={errors.subjectName ? 'border-destructive' : ''}
        />
        {errors.subjectName && (
          <p className="text-sm text-destructive">{errors.subjectName.message}</p>
        )}
      </div>

      {/* Priority Selection */}
      <div className="space-y-4">
        <Label className="text-sm font-medium">How important is this subject?</Label>
        <p className="text-sm text-muted-foreground">
          Higher priority subjects will be scheduled more frequently.
        </p>
        <RadioGroup
          value={selectedPriority}
          onValueChange={(value) => setValue('priority', value as 'low' | 'medium' | 'high')}
        >
          <div className="grid grid-cols-3 gap-3">
            <div
              onClick={() => setValue('priority', 'low')}
              className={`flex flex-col items-center p-4 rounded-lg border cursor-pointer transition-colors ${
                selectedPriority === 'low'
                  ? 'border-green-500 bg-green-50'
                  : 'border-border hover:border-green-300'
              }`}
            >
              <RadioGroupItem value="low" id="low" className="sr-only" />
              <span className="text-2xl mb-1">😌</span>
              <Label htmlFor="low" className="font-medium cursor-pointer text-sm">
                Low
              </Label>
              <p className="text-xs text-muted-foreground text-center mt-1">
                Not urgent
              </p>
            </div>

            <div
              onClick={() => setValue('priority', 'medium')}
              className={`flex flex-col items-center p-4 rounded-lg border cursor-pointer transition-colors ${
                selectedPriority === 'medium'
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-border hover:border-yellow-300'
              }`}
            >
              <RadioGroupItem value="medium" id="medium" className="sr-only" />
              <span className="text-2xl mb-1">📚</span>
              <Label htmlFor="medium" className="font-medium cursor-pointer text-sm">
                Medium
              </Label>
              <p className="text-xs text-muted-foreground text-center mt-1">
                Regular focus
              </p>
            </div>

            <div
              onClick={() => setValue('priority', 'high')}
              className={`flex flex-col items-center p-4 rounded-lg border cursor-pointer transition-colors ${
                selectedPriority === 'high'
                  ? 'border-red-500 bg-red-50'
                  : 'border-border hover:border-red-300'
              }`}
            >
              <RadioGroupItem value="high" id="high" className="sr-only" />
              <span className="text-2xl mb-1">🔥</span>
              <Label htmlFor="high" className="font-medium cursor-pointer text-sm">
                High
              </Label>
              <p className="text-xs text-muted-foreground text-center mt-1">
                Top priority
              </p>
            </div>
          </div>
        </RadioGroup>
      </div>

      {/* Exam Date */}
      <div className="space-y-2">
        <Label htmlFor="examDate" className="text-sm font-medium">
          When is your exam?
        </Label>
        <p className="text-sm text-muted-foreground">
          We&apos;ll create a study plan to help you finish all topics before this date.
        </p>
        <Input
          id="examDate"
          type="date"
          min={today}
          {...register('examDate')}
          className={errors.examDate ? 'border-destructive' : ''}
        />
        {errors.examDate && (
          <p className="text-sm text-destructive">{errors.examDate.message}</p>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4 pt-6">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1" size="lg">
          Back
        </Button>
        <Button type="submit" className="flex-1" size="lg">
          Continue to Next Step
        </Button>
      </div>
    </form>
  )
}
