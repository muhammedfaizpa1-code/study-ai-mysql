'use client'

import { Zap, TrendingUp, RefreshCw, Bell } from 'lucide-react'

const features = [
  {
    icon: Zap,
    title: 'AI Schedule Generation',
    description: 'Automatically create optimized study schedules that fit your lifestyle and goals.',
  },
  {
    icon: TrendingUp,
    title: 'Real-time Progress Tracking',
    description: 'Monitor your learning progress with detailed analytics and performance insights.',
  },
  {
    icon: RefreshCw,
    title: 'Adaptive Rescheduling',
    description: 'Your study plan adapts in real-time based on your performance and needs.',
  },
  {
    icon: Bell,
    title: 'Predictive Alerts',
    description: 'Get notified about potential delays before they happen and stay on track.',
  },
]

export function Features() {
  return (
    <section className="py-20 sm:py-32 bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Powerful Features
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to master your studies with AI-powered insights
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={index}
                className="p-8 rounded-xl border border-border bg-background hover:border-primary/50 transition-all hover:shadow-lg hover:-translate-y-1"
              >
                <div className="mb-4 w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
