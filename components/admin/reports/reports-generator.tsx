'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { Download, FileText } from 'lucide-react'

const reportTypes = [
  { value: 'user_growth', label: 'User Growth Report' },
  { value: 'subscription', label: 'Subscription Revenue' },
  { value: 'ai_usage', label: 'AI Plan Usage' },
]

const sampleReportData = [
  { date: '2024-01-01', metric: '1,200 new users', value: '$12,500' },
  { date: '2024-01-02', metric: '1,150 new users', value: '$11,800' },
  { date: '2024-01-03', metric: '1,380 new users', value: '$14,200' },
  { date: '2024-01-04', metric: '1,290 new users', value: '$13,100' },
  { date: '2024-01-05', metric: '1,420 new users', value: '$14,800' },
]

export function ReportsPage() {
  const [reportType, setReportType] = useState('user_growth')
  const [startDate, setStartDate] = useState('2024-01-01')
  const [endDate, setEndDate] = useState('2024-01-31')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerateReport = async () => {
    setIsGenerating(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsGenerating(false)
  }

  return (
    <div className="space-y-6">
      {/* Report Generator */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Generate Report</CardTitle>
          <CardDescription>Create custom reports for analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Report Type */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">End Date</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>

            {/* Generate Button */}
            <div className="flex items-end">
              <Button
                onClick={handleGenerateReport}
                disabled={isGenerating}
                className="w-full bg-indigo-600 hover:bg-indigo-700"
              >
                {isGenerating ? 'Generating...' : 'Generate'}
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 flex-wrap">
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => window.print()}
            >
              <FileText className="h-4 w-4" />
              Preview PDF
            </Button>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Report Preview</CardTitle>
          <CardDescription>
            {reportTypes.find((t) => t.value === reportType)?.label} from {startDate} to{' '}
            {endDate}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow className="border-slate-200">
                  <TableHead className="text-slate-700 font-semibold">Date</TableHead>
                  <TableHead className="text-slate-700 font-semibold">Metric</TableHead>
                  <TableHead className="text-right text-slate-700 font-semibold">Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sampleReportData.map((row, index) => (
                  <TableRow key={index} className="border-slate-200 hover:bg-slate-50">
                    <TableCell className="text-slate-900">{row.date}</TableCell>
                    <TableCell className="text-slate-600">{row.metric}</TableCell>
                    <TableCell className="text-right font-medium text-slate-900">
                      {row.value}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Download Links */}
          <div className="mt-6 flex gap-3">
            <a
              href="#"
              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center gap-1"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </a>
            <a
              href="#"
              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center gap-1"
            >
              <Download className="h-4 w-4" />
              Download Excel
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
