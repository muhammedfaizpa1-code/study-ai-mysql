import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertTriangle, Zap, CheckCircle } from 'lucide-react'

interface PredictiveAlertProps {
  subjects?: Array<{
    name: string
    progress_percentage: number
    exam_date: string | null
  }>
}

export function PredictiveAlert({ subjects }: PredictiveAlertProps) {
  // Find subjects that need attention (low progress with upcoming exams)
  const needsAttention = subjects?.filter(s => {
    if (!s.exam_date) return false
    const daysUntilExam = Math.ceil((new Date(s.exam_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    const expectedProgress = Math.min(100, ((30 - daysUntilExam) / 30) * 100)
    return s.progress_percentage < expectedProgress - 10
  }) || []

  if (!subjects || subjects.length === 0) {
    return (
      <Card className="border-0 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="pt-6">
          <Alert className="border-blue-200 bg-white">
            <Zap className="h-5 w-5 text-blue-600" />
            <AlertTitle className="text-blue-900">Get Started</AlertTitle>
            <AlertDescription className="text-blue-800 mt-2">
              <p>Add subjects and exam dates to receive personalized study recommendations.</p>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  if (needsAttention.length === 0) {
    return (
      <Card className="border-0 bg-gradient-to-r from-green-50 to-emerald-50">
        <CardContent className="pt-6">
          <Alert className="border-green-200 bg-white">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <AlertTitle className="text-green-900">On Track</AlertTitle>
            <AlertDescription className="text-green-800 mt-2">
              <p>Great job! You&apos;re making good progress on all your subjects. Keep up the excellent work!</p>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  const topPriority = needsAttention[0]

  return (
    <Card className="border-0 bg-gradient-to-r from-amber-50 to-orange-50">
      <CardContent className="pt-6">
        <Alert className="border-amber-200 bg-white">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <AlertTitle className="text-amber-900">Study Alert</AlertTitle>
          <AlertDescription className="text-amber-800 mt-2 space-y-2">
            <p>
              {topPriority.name} needs more attention. You&apos;re at {topPriority.progress_percentage}% progress
              {topPriority.exam_date && ` with exam on ${new Date(topPriority.exam_date).toLocaleDateString()}`}.
            </p>
            <p className="text-sm font-medium flex items-center gap-1">
              <Zap className="h-4 w-4" />
              Recommendation: Increase {topPriority.name} focus to stay on track
            </p>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
