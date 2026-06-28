'use client'

import { Home, Calendar, BookOpen, TrendingUp, BarChart3, Settings, LogOut, Lock } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { useSubscription } from '@/lib/subscription-context'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface MenuItem {
  title: string
  url: string
  icon: any
  badge?: string
  locked?: boolean
  lockedFeature?: string
}

const menuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: Home,
  },
  {
    title: 'Schedule',
    url: '/dashboard/schedule',
    icon: Calendar,
  },
  {
    title: 'Subjects',
    url: '/dashboard/subjects',
    icon: BookOpen,
  },
  {
    title: 'Progress',
    url: '/dashboard/progress',
    icon: TrendingUp,
  },
  {
    title: 'Analytics',
    url: '/dashboard/analytics',
    icon: BarChart3,
    locked: true,
    lockedFeature: 'analyticsBasic',
  },
  {
    title: 'Settings',
    url: '/dashboard/settings',
    icon: Settings,
  },
]

export function SidebarNav() {
  const pathname = usePathname()
  const { userTier, canAccessFeature } = useSubscription()

  return (
    <Sidebar className="border-r border-border" collapsible="icon">
      <SidebarHeader className="border-b px-2 py-3 flex items-center justify-center">
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm cursor-default">
                S
              </div>
            </TooltipTrigger>
            <TooltipContent side="right" className="flex flex-col">
              <span className="font-semibold">StudyAI</span>
              <span className="text-xs text-muted-foreground">
                {userTier === 'pro' ? 'Pro Plan' : 'Free Plan'}
              </span>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </SidebarHeader>
      <SidebarContent className="px-2 py-4">
        <TooltipProvider delayDuration={0}>
          <SidebarMenu>
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.url || pathname.startsWith(item.url + '/')
              const isLocked = item.locked && !canAccessFeature(item.lockedFeature || '')

              return (
                <SidebarMenuItem key={item.url}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <SidebarMenuButton
                        asChild={!isLocked}
                        isActive={isActive}
                        disabled={isLocked}
                        className={`justify-center ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {isLocked ? (
                          <div className="flex items-center justify-center w-full relative">
                            <Icon className="h-5 w-5" />
                            <Lock className="h-2.5 w-2.5 absolute -top-0.5 -right-0.5 text-muted-foreground" />
                          </div>
                        ) : (
                          <Link href={item.url} className="flex items-center justify-center">
                            <Icon className="h-5 w-5" />
                          </Link>
                        )}
                      </SidebarMenuButton>
                    </TooltipTrigger>
                    <TooltipContent side="right" sideOffset={10}>
                      <p>{item.title}</p>
                      {isLocked && (
                        <p className="text-xs text-muted-foreground">Pro plan only</p>
                      )}
                    </TooltipContent>
                  </Tooltip>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </TooltipProvider>
      </SidebarContent>

      <SidebarFooter className="border-t px-2 py-4">
        <TooltipProvider delayDuration={0}>
          <SidebarMenu>
            <SidebarMenuItem>
              <Tooltip>
                <TooltipTrigger asChild>
                  <SidebarMenuButton asChild className="justify-center">
                    <button className="w-full flex items-center justify-center text-destructive hover:text-destructive/90">
                      <LogOut className="h-5 w-5" />
                    </button>
                  </SidebarMenuButton>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={10}>
                  <p>Logout</p>
                </TooltipContent>
              </Tooltip>
            </SidebarMenuItem>
          </SidebarMenu>
        </TooltipProvider>
      </SidebarFooter>
    </Sidebar>
  )
}
