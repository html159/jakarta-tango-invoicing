'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { 
  ArrowLeft, 
  Edit, 
  Download, 
  CheckCircle, 
  Clock,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  DollarSign,
  FileText
} from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

interface Invoice {
  id: string
  invoiceNumber: string
  customer: {
    name: string
    phone?: string
    email?: string
    country?: string
  }
  issueDate: string
  dueDate: string
  totalAmount: number
  currency: 'USD' | 'IDR'
  isPaid: boolean
  paidDate?: string
  remarks?: string
  paymentInfo?: string
  items: Array<{
    id: string
    description: string
    quantity: number
    unitPrice: number
    totalPrice: number
    ticketType: 'SINGLE_DAY' | 'THREE_DAY'
  }>
}

export default function InvoiceViewPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchInvoice()
    }
  }, [params.id])

  const fetchInvoice = async () => {
    try {
      const response = await fetch(`/api/invoices/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setInvoice(data)
      } else if (response.status === 404) {
        router.push('/invoices')
      }
    } catch (error) {
      console.error('Error fetching invoice:', error)
    } finally {
      setLoading(false)
    }
  }

  const togglePaidStatus = async () => {
    if (!invoice) return
    
    setUpdating(true)
    try {
      const response = await fetch(`/api/invoices/${invoice.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isPaid: !invoice.isPaid,
          paidDate: !invoice.isPaid ? new Date().toISOString() : null,
        }),
      })

      if (response.ok) {
        fetchInvoice()
      } else {
        alert('Failed to update payment status')
      }
    } catch (error) {
      console.error('Error updating payment status:', error)
      alert('Failed to update payment status')
    } finally {
      setUpdating(false)
    }
  }

  const formatCurrency = (amount: number, currency: 'USD' | 'IDR') => {
    return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'id-ID', {
      style: 'currency',
      currency: currency,
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invoice Not Found</h1>
          <Link href="/invoices" className="text-pink-600 hover:text-pink-700">
            Back to Invoices
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link
                href="/invoices"
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors mr-6"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Invoices</span>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Invoice {invoice.invoiceNumber}</h1>
                <p className="text-sm text-gray-600">
                  {invoice.isPaid ? 'Paid' : 'Unpaid'} • {format(new Date(invoice.issueDate), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={togglePaidStatus}
                disabled={updating}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all disabled:opacity-50 ${
                  invoice.isPaid
                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                {invoice.isPaid ? <Clock className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                <span>{updating ? 'Updating...' : (invoice.isPaid ? 'Mark Unpaid' : 'Mark Paid')}</span>
              </button>
              <Link
                href={`/invoices/${invoice.id}/edit`}
                className="flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors"
              >
                <Edit className="h-4 w-4" />
                <span>Edit</span>
              </Link>
              <button
                onClick={() => window.open(`/api/invoices/${invoice.id}/pdf`, '_blank')}
                className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF</span>
              </button>
              {invoice.isPaid && (
                <button
                  onClick={() => window.open(`/api/invoices/${invoice.id}/receipt`, '_blank')}
                  className="flex items-center space-x-2 bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Receipt</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Invoice Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Information */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h2>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-gray-400" />
                  <span className="font-medium">{invoice.customer.name}</span>
                </div>
                {invoice.customer.email && (
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <span>{invoice.customer.email}</span>
                  </div>
                )}
                {invoice.customer.phone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-gray-400" />
                    <span>{invoice.customer.phone}</span>
                  </div>
                )}
                {invoice.customer.country && (
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <span>{invoice.customer.country}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Invoice Items */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Invoice Items</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 text-sm font-medium text-gray-600">Description</th>
                      <th className="text-center py-3 text-sm font-medium text-gray-600">Qty</th>
                      <th className="text-right py-3 text-sm font-medium text-gray-600">Unit Price</th>
                      <th className="text-right py-3 text-sm font-medium text-gray-600">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items.map((item) => (
                      <tr key={item.id} className="border-b border-gray-100">
                        <td className="py-3 text-sm text-gray-900">{item.description}</td>
                        <td className="py-3 text-sm text-gray-900 text-center">{item.quantity}</td>
                        <td className="py-3 text-sm text-gray-900 text-right">
                          {formatCurrency(item.unitPrice, invoice.currency)}
                        </td>
                        <td className="py-3 text-sm text-gray-900 text-right">
                          {formatCurrency(item.totalPrice, invoice.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-gray-300">
                      <td colSpan={3} className="py-3 text-sm font-semibold text-gray-900 text-right">
                        Total Amount:
                      </td>
                      <td className="py-3 text-sm font-bold text-gray-900 text-right">
                        {formatCurrency(invoice.totalAmount, invoice.currency)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Remarks */}
            {invoice.remarks && (
              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Remarks</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{invoice.remarks}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h3 className="text-md font-semibold text-gray-900 mb-4">Status</h3>
              <div className="space-y-3">
                <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
                  invoice.isPaid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {invoice.isPaid ? <CheckCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                  <span className="font-medium">
                    {invoice.isPaid ? 'Paid' : 'Unpaid'}
                  </span>
                </div>
                {invoice.isPaid && invoice.paidDate && (
                  <p className="text-sm text-gray-600">
                    Paid on {format(new Date(invoice.paidDate), 'MMM dd, yyyy')}
                  </p>
                )}
              </div>
            </div>

            {/* Dates */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h3 className="text-md font-semibold text-gray-900 mb-4">Important Dates</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Issue Date</p>
                    <p className="font-medium">{format(new Date(invoice.issueDate), 'MMM dd, yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Due Date</p>
                    <p className="font-medium">{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            {invoice.paymentInfo && (
              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <h3 className="text-md font-semibold text-gray-900 mb-4">Payment Information</h3>
                <div className="bg-gray-50 rounded-lg p-3">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono">
                    {invoice.paymentInfo}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
