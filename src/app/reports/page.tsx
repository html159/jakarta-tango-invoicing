'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Download, Calendar, FileText, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

export default function ReportsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [exporting, setExporting] = useState(false)

  // Redirect if not admin
  if (session?.user?.role !== 'ADMIN') {
    router.push('/dashboard')
    return null
  }

  const handleExport = async (format: 'xlsx' | 'csv') => {
    setExporting(true)
    try {
      const params = new URLSearchParams()
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)
      params.append('format', format)

      const response = await fetch(`/api/export/sales?${params.toString()}`)
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `sales-report-${format(new Date(), 'yyyy-MM-dd')}.${format === 'xlsx' ? 'xlsx' : 'csv'}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        alert('Failed to export data')
      }
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export data')
    } finally {
      setExporting(false)
    }
  }

  const handleExportInvoices = async (format: 'xlsx' | 'csv') => {
    setExporting(true)
    try {
      const response = await fetch(`/api/export/invoices?format=${format}`)
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `invoices-${format(new Date(), 'yyyy-MM-dd')}.${format === 'xlsx' ? 'xlsx' : 'csv'}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        alert('Failed to export invoices')
      }
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export invoices')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Link
              href="/dashboard"
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors mr-6"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Reports & Export</h1>
              <p className="text-sm text-gray-600">Export sales data and invoices</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sales Data Export */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-gray-100">
          <div className="flex items-center space-x-3 mb-4">
            <FileText className="h-6 w-6 text-pink-600" />
            <h2 className="text-lg font-semibold text-gray-900">Sales Data Export</h2>
          </div>
          
          <p className="text-gray-600 mb-6">
            Export comprehensive sales data including revenue, income, and receivables by date range.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => handleExport('xlsx')}
              disabled={exporting}
              className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Export as Excel</span>
            </button>
            <button
              onClick={() => handleExport('csv')}
              disabled={exporting}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Export as CSV</span>
            </button>
          </div>
        </div>

        {/* Invoices Export */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center space-x-3 mb-4">
            <Calendar className="h-6 w-6 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">All Invoices Export</h2>
          </div>
          
          <p className="text-gray-600 mb-6">
            Export all invoices and receipts data to date.
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => handleExportInvoices('xlsx')}
              disabled={exporting}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-indigo-600 transition-all disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Export Invoices as Excel</span>
            </button>
            <button
              onClick={() => handleExportInvoices('csv')}
              disabled={exporting}
              className="flex items-center space-x-2 bg-gradient-to-r from-gray-500 to-slate-500 text-white px-6 py-3 rounded-lg hover:from-gray-600 hover:to-slate-600 transition-all disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Export Invoices as CSV</span>
            </button>
          </div>
        </div>

        {exporting && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 shadow-xl">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-pink-600"></div>
                <span>Exporting data...</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
