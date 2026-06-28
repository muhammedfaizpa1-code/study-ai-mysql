'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Send, MoreHorizontal } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { createAnnouncement } from '@/lib/actions/database'

interface Announcement {
  id: string
  title: string
  recipients: string
  sentAt: Date
  status: 'sent' | 'scheduled' | 'failed'
  readCount: number
  totalRecipients: number
}

interface SupportQuery {
  id: string
  studentName: string
  subject: string
  message: string
  createdAt: Date
  status: 'open' | 'in_progress' | 'resolved'
  priority: 'low' | 'medium' | 'high'
}

interface AnnouncementsPageProps {
  announcements: Announcement[]
  supportQueries: SupportQuery[]
}

function StatusBadge({ status }: { status: 'sent' | 'scheduled' | 'failed' }) {
  const colors = {
    sent: 'bg-green-100 text-green-800',
    scheduled: 'bg-blue-100 text-blue-800',
    failed: 'bg-red-100 text-red-800',
  }
  return <Badge className={colors[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
}

function PriorityBadge({ priority }: { priority: 'low' | 'medium' | 'high' }) {
  const colors = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-amber-100 text-amber-800',
    high: 'bg-red-100 text-red-800',
  }
  return (
    <Badge className={colors[priority]}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </Badge>
  )
}

export function AnnouncementsPage({ announcements, supportQueries }: AnnouncementsPageProps) {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [recipients, setRecipients] = useState('all')
  const [isSending, setIsSending] = useState(false)

  const handleSend = async () => {
    if (!title.trim() || !message.trim()) return
    
    setIsSending(true)
    try {
      await createAnnouncement(title, message, recipients)
      setTitle('')
      setMessage('')
      setRecipients('all')
    } catch (error) {
      console.error('Failed to send announcement:', error)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="announcements" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
          <TabsTrigger value="support">Support Inbox ({supportQueries.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="announcements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Send Announcement</CardTitle>
              <CardDescription>Communicate with students directly</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Title</Label>
                <Input
                  placeholder="Announcement title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="border-slate-200"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Message</Label>
                <Textarea
                  placeholder="Type your announcement message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="border-slate-200 min-h-24"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Recipients</Label>
                <Select value={recipients} onValueChange={setRecipients}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Students</SelectItem>
                    <SelectItem value="pro">Pro Users Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={handleSend} 
                  className="bg-indigo-600 hover:bg-indigo-700 gap-2"
                  disabled={isSending || !title.trim() || !message.trim()}
                >
                  <Send className="h-4 w-4" />
                  {isSending ? 'Sending...' : 'Send Now'}
                </Button>
                <Button variant="outline">Schedule for Later</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Announcement History</CardTitle>
              <CardDescription>Previous announcements sent to students</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-slate-200 overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow className="border-slate-200">
                      <TableHead className="text-slate-700 font-semibold">Title</TableHead>
                      <TableHead className="text-slate-700 font-semibold">Recipients</TableHead>
                      <TableHead className="text-slate-700 font-semibold">Sent At</TableHead>
                      <TableHead className="text-slate-700 font-semibold">Status</TableHead>
                      <TableHead className="text-slate-700 font-semibold">Read</TableHead>
                      <TableHead className="text-right text-slate-700 font-semibold">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {announcements.length > 0 ? (
                      announcements.map((announcement) => (
                        <TableRow
                          key={announcement.id}
                          className="border-slate-200 hover:bg-slate-50"
                        >
                          <TableCell className="text-slate-900 font-medium">
                            {announcement.title}
                          </TableCell>
                          <TableCell className="text-slate-600">{announcement.recipients}</TableCell>
                          <TableCell className="text-slate-600 text-sm">
                            {announcement.sentAt.toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={announcement.status} />
                          </TableCell>
                          <TableCell className="text-slate-600">
                            {announcement.readCount}/{announcement.totalRecipients}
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
                                <DropdownMenuItem>Resend</DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No announcements sent yet
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="support" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Support Queries</CardTitle>
              <CardDescription>Student support requests and feedback</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-slate-200 overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow className="border-slate-200">
                      <TableHead className="text-slate-700 font-semibold">Student</TableHead>
                      <TableHead className="text-slate-700 font-semibold">Subject</TableHead>
                      <TableHead className="text-slate-700 font-semibold">Created</TableHead>
                      <TableHead className="text-slate-700 font-semibold">Priority</TableHead>
                      <TableHead className="text-slate-700 font-semibold">Status</TableHead>
                      <TableHead className="text-right text-slate-700 font-semibold">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {supportQueries.length > 0 ? (
                      supportQueries.map((query) => (
                        <TableRow key={query.id} className="border-slate-200 hover:bg-slate-50">
                          <TableCell className="text-slate-900 font-medium">{query.studentName}</TableCell>
                          <TableCell className="text-slate-600">{query.subject}</TableCell>
                          <TableCell className="text-slate-600 text-sm">
                            {query.createdAt.toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <PriorityBadge priority={query.priority} />
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                query.status === 'open'
                                  ? 'bg-red-100 text-red-800'
                                  : query.status === 'in_progress'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-green-100 text-green-800'
                              }
                            >
                              {query.status === 'open' ? 'Open' : query.status === 'in_progress' ? 'In Progress' : 'Resolved'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm">
                              Reply
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No support queries
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
