'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Play, BookOpen, FileText, ExternalLink } from 'lucide-react'

interface Resource {
  title: string
  type: 'Video' | 'Article' | 'Practice'
  time: string
  url: string
}

const mockResources: { [key: string]: Resource[] } = {
  'Introduction to Concepts': [
    {
      title: 'Learn the Fundamentals - Full Guide',
      type: 'Video',
      time: '45 min',
      url: 'https://example.com',
    },
    {
      title: 'Complete Overview Article',
      type: 'Article',
      time: '15 min',
      url: 'https://example.com',
    },
  ],
  'Advanced Methods': [
    {
      title: 'Master Advanced Techniques',
      type: 'Video',
      time: '90 min',
      url: 'https://example.com',
    },
    {
      title: 'Practice Problems & Solutions',
      type: 'Practice',
      time: '60 min',
      url: 'https://example.com',
    },
  ],
  'Problem Solving': [
    {
      title: 'Problem-Solving Workshop',
      type: 'Video',
      time: '60 min',
      url: 'https://example.com',
    },
  ],
}

interface ResourceRecommendationsProps {
  difficultTopics?: string[]
}

export function ResourceRecommendations({
  difficultTopics = [],
}: ResourceRecommendationsProps) {
  const topicsToShow = difficultTopics.length > 0 ? difficultTopics : Object.keys(mockResources).slice(0, 2)

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Recommended Resources</h3>
        <p className="text-sm text-muted-foreground">
          Resources to help you master these topics
        </p>
      </div>

      <div className="space-y-3">
        {topicsToShow.map((topic) => (
          <div key={topic} className="space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              <h4 className="font-medium">{topic}</h4>
            </div>

            {(mockResources[topic] || []).map((resource, idx) => (
              <Card key={idx} className="p-4 hover:border-primary/50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {resource.type === 'Video' ? (
                        <Play className="w-4 h-4 text-red-500" />
                      ) : resource.type === 'Article' ? (
                        <FileText className="w-4 h-4 text-blue-500" />
                      ) : (
                        <BookOpen className="w-4 h-4 text-green-500" />
                      )}
                      <p className="font-medium text-sm">{resource.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {resource.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {resource.time}
                      </span>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
