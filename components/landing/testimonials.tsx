'use client'

import { Star } from 'lucide-react'

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Medical Student',
    avatar: '👩‍🎓',
    rating: 5,
    content:
      'StudyAI transformed how I prepare for exams. The adaptive scheduling alone saved me countless hours of wasted study time.',
  },
  {
    name: 'Michael Rodriguez',
    role: 'Engineering Major',
    avatar: '👨‍💻',
    rating: 5,
    content:
      'The predictive alerts help me catch when I\'m falling behind before it\'s too late. Absolutely game-changing for my GPA.',
  },
  {
    name: 'Emma Thompson',
    role: 'Law Student',
    avatar: '👩‍⚖️',
    rating: 5,
    content:
      'Finally, a study tool that actually understands how I learn best. The personalization is incredible and it really works.',
  },
  {
    name: 'James Kim',
    role: 'PhD Candidate',
    avatar: '👨‍🔬',
    rating: 5,
    content:
      'As someone pursuing advanced studies, StudyAI has been invaluable for managing complex research alongside coursework.',
  },
]

export function Testimonials() {
  return (
    <section className="py-20 sm:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Loved by Students
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            See what students around the world are saying about StudyAI
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="p-8 rounded-xl border border-border bg-card hover:border-primary/50 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-4xl">{testimonial.avatar}</div>
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>

              <p className="text-muted-foreground leading-relaxed">
                &quot;{testimonial.content}&quot;
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
