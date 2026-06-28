'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Clock, Plus, X } from 'lucide-react'

const step1Schema = z.object({
  studyHoursStart: z.string().regex(/^\d{1,2}:\d{2}$/, 'Invalid time format'),
  studyHoursEnd: z.string().regex(/^\d{1,2}:\d{2}$/, 'Invalid time format'),
  focusDuration: z.coerce.number().min(15).max(180),
  breakInterval: z.coerce.number().min(5).max(60),
  preferredTimeSlots: z.array(z.string()).min(1, 'Select at least one time slot'),
})

type Step1Data = z.infer<typeof step1Schema>

interface Step1PreferencesProps {
  onNext: (data: Step1Data) => void
  initialData?: Partial<Step1Data>
}

const defaultTimeSlots = [
  { value: '06:00', label: 'Early Morning (6 AM)' },
  { value: '09:00', label: 'Morning (9 AM)' },
  { value: '11:00', label: 'Late Morning (11 AM)' },
  { value: '14:00', label: 'Afternoon (2 PM)' },
  { value: '16:00', label: 'Late Afternoon (4 PM)' },
  { value: '18:00', label: 'Evening (6 PM)' },
  { value: '20:00', label: 'Night (8 PM)' },
  { value: '22:00', label: 'Late Night (10 PM)' },
]

export function Step1Preferences({ onNext, initialData }: Step1PreferencesProps) {
  const [customSlot, setCustomSlot] = useState('')
  const [customSlots, setCustomSlots] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      studyHoursStart: '09:00',
      studyHoursEnd: '18:00',
      focusDuration: 45,
      breakInterval: 15,
      preferredTimeSlots: ['09:00', '14:00', '16:00'],
      ...initialData,
    },
  })

  const selectedSlots = watch('preferredTimeSlots') || []

  const toggleSlot = (slot: string) => {
    const current = selectedSlots
    if (current.includes(slot)) {
      setValue('preferredTimeSlots', current.filter(s => s !== slot))
    } else {
      setValue('preferredTimeSlots', [...current, slot].sort())
    }
  }

  const addCustomSlot = () => {
    if (customSlot && !selectedSlots.includes(customSlot) && !customSlots.includes(customSlot)) {
      setCustomSlots([...customSlots, customSlot])
      setValue('preferredTimeSlots', [...selectedSlots, customSlot].sort())
      setCustomSlot('')
    }
  }

  const removeCustomSlot = (slot: string) => {
    setCustomSlots(customSlots.filter(s => s !== slot))
    setValue('preferredTimeSlots', selectedSlots.filter(s => s !== slot))
  }

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-8">
      {/* Study Hours Range */}
      <div className="space-y-4">
        <Label className="text-sm font-medium">When do you prefer to study?</Label>
        <p className="text-sm text-muted-foreground">
          Set your daily study window. We&apos;ll schedule tasks within this time range.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="studyHoursStart" className="text-xs text-muted-foreground">
              Start Time
            </Label>
            <Input
              id="studyHoursStart"
              type="time"
              {...register('studyHoursStart')}
              className={errors.studyHoursStart ? 'border-destructive' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="studyHoursEnd" className="text-xs text-muted-foreground">
              End Time
            </Label>
            <Input
              id="studyHoursEnd"
              type="time"
              {...register('studyHoursEnd')}
              className={errors.studyHoursEnd ? 'border-destructive' : ''}
            />
          </div>
        </div>
      </div>

      {/* Preferred Time Slots */}
      <div className="space-y-4">
        <Label className="text-sm font-medium">Preferred Study Time Slots</Label>
        <p className="text-sm text-muted-foreground">
          Select the specific times you&apos;d like to study. You can also add custom times.
        </p>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {defaultTimeSlots.map((slot) => (
            <div
              key={slot.value}
              onClick={() => toggleSlot(slot.value)}
              className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                selectedSlots.includes(slot.value)
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div 
                className={`h-4 w-4 rounded border flex items-center justify-center ${
                  selectedSlots.includes(slot.value) 
                    ? 'bg-primary border-primary text-primary-foreground' 
                    : 'border-input'
                }`}
              >
                {selectedSlots.includes(slot.value) && (
                  <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <div>
                <p className="text-sm font-medium">{slot.value}</p>
                <p className="text-xs text-muted-foreground">{slot.label.split(' ')[0]}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Custom Time Slots */}
        {customSlots.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {customSlots.map((slot) => (
              <div
                key={slot}
                className="flex items-center gap-1 px-3 py-1 bg-primary/10 rounded-full text-sm"
              >
                <Clock className="h-3 w-3" />
                {slot}
                <button
                  type="button"
                  onClick={() => removeCustomSlot(slot)}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add Custom Slot */}
        <div className="flex gap-2">
          <Input
            type="time"
            value={customSlot}
            onChange={(e) => setCustomSlot(e.target.value)}
            placeholder="Add custom time"
            className="w-32"
          />
          <Button type="button" variant="outline" size="sm" onClick={addCustomSlot}>
            <Plus className="h-4 w-4 mr-1" />
            Add Time
          </Button>
        </div>

        {errors.preferredTimeSlots && (
          <p className="text-sm text-destructive">{errors.preferredTimeSlots.message}</p>
        )}
      </div>

      {/* Focus Duration & Break */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="focusDuration" className="text-sm font-medium">
            Session Duration
          </Label>
          <p className="text-xs text-muted-foreground mb-2">
            How long is each study session?
          </p>
          <div className="flex items-center gap-2">
            <Input
              id="focusDuration"
              type="number"
              min="15"
              max="180"
              {...register('focusDuration', { valueAsNumber: true })}
              className="w-20"
            />
            <span className="text-sm text-muted-foreground">minutes</span>
          </div>
          {errors.focusDuration && (
            <p className="text-sm text-destructive">{errors.focusDuration.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="breakInterval" className="text-sm font-medium">
            Break Duration
          </Label>
          <p className="text-xs text-muted-foreground mb-2">
            How long are your breaks?
          </p>
          <div className="flex items-center gap-2">
            <Input
              id="breakInterval"
              type="number"
              min="5"
              max="60"
              {...register('breakInterval', { valueAsNumber: true })}
              className="w-20"
            />
            <span className="text-sm text-muted-foreground">minutes</span>
          </div>
          {errors.breakInterval && (
            <p className="text-sm text-destructive">{errors.breakInterval.message}</p>
          )}
        </div>
      </div>

      {/* Summary Preview */}
      <div className="p-4 bg-muted/50 rounded-lg">
        <h4 className="text-sm font-medium mb-2">Your Study Schedule Preview</h4>
        <p className="text-sm text-muted-foreground">
          {selectedSlots.length} sessions per day, {watch('focusDuration')} min each with {watch('breakInterval')} min breaks
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Estimated daily study: ~{Math.round((selectedSlots.length * watch('focusDuration')) / 60 * 10) / 10} hours
        </p>
      </div>

      {/* Submit Button */}
      <Button type="submit" className="w-full" size="lg">
        Continue to Next Step
      </Button>
    </form>
  )
}
