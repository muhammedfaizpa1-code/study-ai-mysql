import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, CreditCard, TrendingUp, Zap } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  description: string
  icon: React.ReactNode
  color: 'blue' | 'green' | 'purple' | 'orange'
}

interface DashboardStatsProps {
  stats: {
    totalStudents: number
    proSubscribers: number
    activeToday: number
    newThisMonth: number
  }
}

function StatCard({ title, value, description, icon, color }: StatCardProps) {
  const bgColor = {
    blue: 'bg-blue-50',
    green: 'bg-green-50',
    purple: 'bg-purple-50',
    orange: 'bg-orange-50',
  }[color]

  const iconColor = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    purple: 'text-purple-600',
    orange: 'text-orange-600',
  }[color]

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-slate-700">{title}</CardTitle>
          <div className={`${bgColor} p-2 rounded-lg ${iconColor}`}>{icon}</div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        <p className="text-xs text-slate-600 mt-1">{description}</p>
      </CardContent>
    </Card>
  )
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="Total Students"
        value={stats.totalStudents.toLocaleString()}
        description={`${stats.activeToday} active today`}
        icon={<Users className="h-5 w-5" />}
        color="blue"
      />
      <StatCard
        title="Pro Subscribers"
        value={stats.proSubscribers.toLocaleString()}
        description="Premium plan users"
        icon={<CreditCard className="h-5 w-5" />}
        color="green"
      />
      <StatCard
        title="Active Today"
        value={stats.activeToday.toLocaleString()}
        description="Users logged in today"
        icon={<TrendingUp className="h-5 w-5" />}
        color="purple"
      />
      <StatCard
        title="New This Month"
        value={stats.newThisMonth}
        description="New student signups"
        icon={<Zap className="h-5 w-5" />}
        color="orange"
      />
    </div>
  )
}
