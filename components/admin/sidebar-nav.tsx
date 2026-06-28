'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, CreditCard, FileText, Bell, Zap, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export function AdminSidebarNav() {
  const pathname = usePathname()

  const routes = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      href: '/admin',
      active: pathname === '/admin',
    },
    {
      label: 'Users',
      icon: Users,
      href: '/admin/users',
      active: pathname === '/admin/users',
    },
    {
      label: 'Subscriptions',
      icon: CreditCard,
      href: '/admin/subscriptions',
      active: pathname === '/admin/subscriptions',
    },
    {
      label: 'Reports',
      icon: FileText,
      href: '/admin/reports',
      active: pathname === '/admin/reports',
    },
    {
      label: 'Announcements',
      icon: Bell,
      href: '/admin/announcements',
      active: pathname === '/admin/announcements',
    },
    {
      label: 'AI Monitoring',
      icon: Zap,
      href: '/admin/ai-monitoring',
      active: pathname === '/admin/ai-monitoring',
    },
  ]

  return (
    <nav className="flex flex-col gap-6 px-2 py-6 w-16">
      {/* Logo */}
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-700 text-white font-bold text-sm cursor-default">
                A
              </div>
            </div>
          </TooltipTrigger>
          <TooltipContent side="right" className="flex flex-col">
            <span className="font-semibold">Admin</span>
            <span className="text-xs text-slate-400">StudyAI Control Panel</span>
          </TooltipContent>
        </Tooltip>

        {/* Navigation Links */}
        <div className="flex-1 space-y-2 mt-4">
          {routes.map((route) => {
            const Icon = route.icon
            return (
              <Tooltip key={route.href}>
                <TooltipTrigger asChild>
                  <Link
                    href={route.href}
                    className={cn(
                      'flex items-center justify-center rounded-lg p-3 transition-colors',
                      route.active
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={10}>
                  <p>{route.label}</p>
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>

        {/* Logout */}
        <div className="border-t border-slate-700 pt-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="flex w-full items-center justify-center rounded-lg p-3 text-slate-300 transition-colors hover:bg-slate-700/50 hover:text-white">
                <LogOut className="h-5 w-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={10}>
              <p>Logout</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </nav>
  )
}
