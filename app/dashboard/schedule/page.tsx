import { WeeklyCalendar } from '@/components/dashboard/schedule/weekly-calendar'
import { DailyTaskList } from '@/components/dashboard/schedule/daily-task-list'

export default function SchedulePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Schedule</h1>
        <p className="text-muted-foreground mt-2">Your personalized study schedule powered by AI.</p>
      </div>

      <WeeklyCalendar />
      
      <DailyTaskList />
    </div>
  )
}
