'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { MoreHorizontal } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface Subscription {
  id: string
  studentName: string
  studentEmail: string
  plan: 'free' | 'pro'
  status: 'active' | 'expired' | 'cancelled'
  startDate: Date
  renewalDate: Date
}

interface SubscriptionsTableProps {
  subscriptions: Subscription[]
}

function PlanBadge({ plan }: { plan: 'free' | 'pro' }) {
  const colors = {
    free: 'bg-gray-100 text-gray-800',
    pro: 'bg-blue-100 text-blue-800',
  }
  const labels = {
    free: 'Free',
    pro: 'Pro',
  }
  return <Badge className={colors[plan]}>{labels[plan]}</Badge>
}

function StatusBadge({ status }: { status: 'active' | 'expired' | 'cancelled' }) {
  const colors = {
    active: 'bg-green-100 text-green-800',
    expired: 'bg-amber-100 text-amber-800',
    cancelled: 'bg-red-100 text-red-800',
  }
  const labels = {
    active: 'Active',
    expired: 'Expired',
    cancelled: 'Cancelled',
  }
  return <Badge className={colors[status]}>{labels[status]}</Badge>
}

export function SubscriptionsTable({ subscriptions }: SubscriptionsTableProps) {
  const activeCount = subscriptions.filter(s => s.status === 'active').length
  const expiredCount = subscriptions.filter(s => s.status === 'expired').length
  const cancelledCount = subscriptions.filter(s => s.status === 'cancelled').length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Subscriptions</CardTitle>
            <CardDescription>Monitor and manage student subscriptions</CardDescription>
          </div>
          <Button className="bg-indigo-600 hover:bg-indigo-700">Export CSV</Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="mb-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="all">All ({subscriptions.length})</TabsTrigger>
            <TabsTrigger value="pro">Pro ({subscriptions.filter(s => s.plan === 'pro').length})</TabsTrigger>
            <TabsTrigger value="active">Active ({activeCount})</TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="space-y-4">
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="border-slate-200">
                    <TableHead className="text-slate-700 font-semibold">Student</TableHead>
                    <TableHead className="text-slate-700 font-semibold">Plan</TableHead>
                    <TableHead className="text-slate-700 font-semibold">Start Date</TableHead>
                    <TableHead className="text-slate-700 font-semibold">Renewal Date</TableHead>
                    <TableHead className="text-slate-700 font-semibold">Status</TableHead>
                    <TableHead className="text-right text-slate-700 font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subscriptions.length > 0 ? (
                    subscriptions.map((subscription) => (
                      <TableRow key={subscription.id} className="border-slate-200 hover:bg-slate-50">
                        <TableCell className="text-slate-900 font-medium">
                          <div>
                            <p>{subscription.studentName}</p>
                            <p className="text-xs text-slate-500">{subscription.studentEmail}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <PlanBadge plan={subscription.plan} />
                        </TableCell>
                        <TableCell className="text-slate-600 text-sm">
                          {subscription.startDate.toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-slate-600 text-sm">
                          {subscription.renewalDate.toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={subscription.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>View Details</DropdownMenuItem>
                              <DropdownMenuItem>Change Plan</DropdownMenuItem>
                              <DropdownMenuItem>Extend Renewal</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">Cancel</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No subscriptions found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 text-sm text-slate-600">
          Total subscriptions: {subscriptions.length} | Active: {activeCount} | Expired: {expiredCount} | Cancelled: {cancelledCount}
        </div>
      </CardContent>
    </Card>
  )
}
