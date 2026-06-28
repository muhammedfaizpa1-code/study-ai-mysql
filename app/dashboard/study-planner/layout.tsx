import { StudyPlannerProvider } from '@/components/study-planner/study-planner-context'

export const metadata = {
  title: 'AI Study Planner',
  description: 'Generate personalized study plans with AI',
}

export default function StudyPlannerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <StudyPlannerProvider>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">AI Study Planner</h1>
          <p className="text-muted-foreground">
            Generate a personalized study plan powered by AI
          </p>
        </div>
        {children}
      </div>
    </StudyPlannerProvider>
  )
}
