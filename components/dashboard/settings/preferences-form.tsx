'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'

import { useToast } from '@/hooks/use-toast'
import { Loader2, Plus, X, Clock } from 'lucide-react'

const defaultTimeSlots = [
  { value: '06:00', label: 'Early Morning' },
  { value: '09:00', label: 'Morning' },
  { value: '11:00', label: 'Late Morning' },
  { value: '14:00', label: 'Afternoon' },
  { value: '16:00', label: 'Late Afternoon' },
  { value: '18:00', label: 'Evening' },
  { value: '20:00', label: 'Night' },
  { value: '22:00', label: 'Late Night' },
]

interface Preferences {
  session_length: number
  break_interval: number
  study_start_time: string
  study_end_time: string
  preferred_time_slots: string[]
}

export function PreferencesForm() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [preferences, setPreferences] = useState<Preferences>({
    session_length: 45,
    break_interval: 15,
    study_start_time: '09:00',
    study_end_time: '18:00',
    preferred_time_slots: ['09:00', '14:00', '16:00'],
  })
  const [customSlot, setCustomSlot] = useState('')
  const [customSlots, setCustomSlots] = useState<string[]>([])
  
  const { toast } = useToast()

  useEffect(() => {
    fetchPreferences()
  }, [])

  async function fetchPreferences() {
    try {
      const res = await fetch('/api/preferences')
      const data = await res.json()
      if (data) {
        let slots = data.preferred_time_slots || ['09:00', '14:00', '16:00']
        if (typeof slots === 'string') { try { slots = JSON.parse(slots) } catch {} }
        setPreferences({
          session_length: data.session_length || 45,
          break_interval: data.break_interval || 15,
          study_start_time: data.study_start_time || '09:00',
          study_end_time: data.study_end_time || '18:00',
          preferred_time_slots: slots,
        })
        const defaultValues = defaultTimeSlots.map(s => s.value)
        const customs = slots.filter((s: string) => !defaultValues.includes(s))
        setCustomSlots(customs)
      }
    } catch (error) {
      console.error('Error fetching preferences:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleSlot = (slot: string) => {
    const current = preferences.preferred_time_slots
    if (current.includes(slot)) {
      setPreferences(prev => ({
        ...prev,
        preferred_time_slots: current.filter(s => s !== slot),
      }))
    } else {
      setPreferences(prev => ({
        ...prev,
        preferred_time_slots: [...current, slot].sort(),
      }))
    }
  }

  const addCustomSlot = () => {
    if (customSlot && !preferences.preferred_time_slots.includes(customSlot) && !customSlots.includes(customSlot)) {
      setCustomSlots([...customSlots, customSlot])
      setPreferences(prev => ({
        ...prev,
        preferred_time_slots: [...prev.preferred_time_slots, customSlot].sort(),
      }))
      setCustomSlot('')
    }
  }

  const removeCustomSlot = (slot: string) => {
    setCustomSlots(customSlots.filter(s => s !== slot))
    setPreferences(prev => ({
      ...prev,
      preferred_time_slots: prev.preferred_time_slots.filter(s => s !== slot),
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const allSlots = [...preferences.preferred_time_slots, ...customSlots]
      const res = await fetch('/api/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_length: preferences.session_length,
          break_interval: preferences.break_interval,
          study_start_time: preferences.study_start_time,
          study_end_time: preferences.study_end_time,
          preferred_time_slots: allSlots,
          daily_study_hours: Math.round((allSlots.length * preferences.session_length) / 60),
        }),
      })
      const error = res.ok ? null : { message: 'Failed to save preferences' }

      toast({
        title: 'Preferences Saved',
        description: 'Your study preferences have been updated.',
      })
    } catch (error) {
      console.error('Error saving preferences:', error)
      toast({
        title: 'Error',
        description: 'Failed to save preferences',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Study Preferences</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Study Preferences</CardTitle>
        <CardDescription>Customize your study schedule settings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Study Time Range */}
        <div className="space-y-4">
          <Label className="text-sm font-medium">Study Time Window</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Start Time</Label>
              <Input
                type="time"
                value={preferences.study_start_time}
                onChange={(e) => setPreferences(prev => ({ ...prev, study_start_time: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">End Time</Label>
              <Input
                type="time"
                value={preferences.study_end_time}
                onChange={(e) => setPreferences(prev => ({ ...prev, study_end_time: e.target.value }))}
              />
            </div>
          </div>
        </div>

        {/* Preferred Time Slots */}
        <div className="space-y-4">
          <Label className="text-sm font-medium">Preferred Study Time Slots</Label>
          <p className="text-sm text-muted-foreground">
            Select when you prefer to study each day.
          </p>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {defaultTimeSlots.map((slot) => (
              <div
                key={slot.value}
                onClick={() => toggleSlot(slot.value)}
                className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                  preferences.preferred_time_slots.includes(slot.value)
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <Checkbox
                  checked={preferences.preferred_time_slots.includes(slot.value)}
                  onCheckedChange={() => toggleSlot(slot.value)}
                />
                <div>
                  <p className="text-sm font-medium">{slot.value}</p>
                  <p className="text-xs text-muted-foreground">{slot.label}</p>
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
        </div>

        {/* Session Settings */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="session-duration">Session Duration</Label>
            <div className="flex items-center gap-2">
              <Input
                id="session-duration"
                type="number"
                min="15"
                max="120"
                step="5"
                value={preferences.session_length}
                onChange={(e) => setPreferences(prev => ({ ...prev, session_length: parseInt(e.target.value) || 45 }))}
                className="w-20"
              />
              <span className="text-sm text-muted-foreground">minutes</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="break-duration">Break Duration</Label>
            <div className="flex items-center gap-2">
              <Input
                id="break-duration"
                type="number"
                min="5"
                max="30"
                step="5"
                value={preferences.break_interval}
                onChange={(e) => setPreferences(prev => ({ ...prev, break_interval: parseInt(e.target.value) || 15 }))}
                className="w-20"
              />
              <span className="text-sm text-muted-foreground">minutes</span>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="p-4 bg-muted/50 rounded-lg">
          <h4 className="text-sm font-medium mb-2">Schedule Summary</h4>
          <p className="text-sm text-muted-foreground">
            {preferences.preferred_time_slots.length} sessions per day, {preferences.session_length} min each with {preferences.break_interval} min breaks
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Estimated daily study: ~{Math.round((preferences.preferred_time_slots.length * preferences.session_length) / 60 * 10) / 10} hours
          </p>
        </div>

        <Button onClick={handleSave} disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Save Preferences
        </Button>
      </CardContent>
    </Card>
  )
}
