'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { MoreHorizontal, Search, Loader2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { updateUserSubscription } from '@/lib/actions/database'
import { useRouter } from 'next/navigation'

interface Student {
  id: string
  name: string
  email: string
  joinDate: Date
  plan: 'free' | 'pro'
  status: 'active' | 'inactive'
}

function SubscriptionBadge({ subscription }: { subscription: 'free' | 'pro' }) {
  const colors = {
    free: 'bg-gray-100 text-gray-800',
    pro: 'bg-blue-100 text-blue-800',
  }
  const labels = {
    free: 'Free',
    pro: 'Pro',
  }
  return <Badge className={colors[subscription]}>{labels[subscription]}</Badge>
}

export function StudentsTable({ initialStudents }: { initialStudents?: Student[] }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [students, setStudents] = useState<Student[]>(initialStudents || [])
  const [loading, setLoading] = useState(!initialStudents)
  const [updating, setUpdating] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (initialStudents) {
      setStudents(initialStudents)
      setLoading(false)
    }
  }, [initialStudents])

  const handleUpdateSubscription = async (userId: string, newTier: 'free' | 'pro') => {
    setUpdating(userId)
    try {
      await updateUserSubscription(userId, newTier)
      // Update local state
      setStudents(prev => prev.map(s => 
        s.id === userId ? { ...s, plan: newTier } : s
      ))
      router.refresh()
    } catch (error) {
      console.error('Error updating subscription:', error)
    } finally {
      setUpdating(null)
    }
  }

  const filtered = students.filter(
    (u) =>
      (u.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Students</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Students</CardTitle>
            <CardDescription>Manage all registered students on the platform</CardDescription>
          </div>
          <Button className="bg-indigo-600 hover:bg-indigo-700">Export CSV</Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Search Bar */}
        <div className="mb-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-slate-200"
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-slate-200 overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-slate-200">
                <TableHead className="text-slate-700 font-semibold">Name</TableHead>
                <TableHead className="text-slate-700 font-semibold">Email</TableHead>
                <TableHead className="text-slate-700 font-semibold">Plan</TableHead>
                <TableHead className="text-slate-700 font-semibold">Joined</TableHead>
                <TableHead className="text-right text-slate-700 font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No students found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((student) => (
                  <TableRow key={student.id} className="border-slate-200 hover:bg-slate-50">
                    <TableCell className="text-slate-900 font-medium">
                      {student.name || 'No name'}
                    </TableCell>
                    <TableCell className="text-slate-600">{student.email}</TableCell>
                    <TableCell>
                      <SubscriptionBadge subscription={student.plan} />
                    </TableCell>
                    <TableCell className="text-slate-600 text-sm">
                      {new Date(student.joinDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" disabled={updating === student.id}>
                            {updating === student.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <MoreHorizontal className="h-4 w-4" />
                            )}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Profile</DropdownMenuItem>
                          {student.plan === 'free' ? (
                            <DropdownMenuItem 
                              className="text-blue-600"
                              onClick={() => handleUpdateSubscription(student.id, 'pro')}
                            >
                              Upgrade to Pro
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem 
                              className="text-orange-600"
                              onClick={() => handleUpdateSubscription(student.id, 'free')}
                            >
                              Downgrade to Free
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Info */}
        <div className="mt-4 text-sm text-slate-600">
          Showing {filtered.length} of {students.length} students
        </div>
      </CardContent>
    </Card>
  )
}
