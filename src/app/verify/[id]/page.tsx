import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { format } from 'date-fns'
import { CheckCircle, Calendar, User, Ticket } from 'lucide-react'

interface VerifyPageProps {
  params: {
    id: string
  }
}

export default async function VerifyPage({ params }: VerifyPageProps) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: {
      customer: true,
      items: true,
    },
  })

  if (!invoice || !invoice.isPaid) {
    notFound()
  }

  const ticketSummary = invoice.items.reduce((acc, item) => {
    const type = item.ticketType === 'SINGLE_DAY' ? 'Single Day' : 'Three Day'
    acc[type] = (acc[type] || 0) + item.quantity
    return acc
  }, {} as Record<string, number>)

  const totalTickets = invoice.items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Valid Ticket
          </h1>
          <p className="text-gray-600">Jakarta Tango Marathon</p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <User className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Customer</p>
              <p className="font-medium text-gray-900">{invoice.customer.name}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Calendar className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Purchase Date</p>
              <p className="font-medium text-gray-900">
                {format(new Date(invoice.paidDate || invoice.issueDate), 'MMM dd, yyyy')}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Ticket className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Tickets</p>
              <div className="space-y-1">
                {Object.entries(ticketSummary).map(([type, quantity]) => (
                  <p key={type} className="font-medium text-gray-900">
                    {type}: {quantity} ticket{quantity > 1 ? 's' : ''}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-pink-50 rounded-lg p-4 mt-6">
            <p className="text-center text-pink-800 font-medium">
              Total: {totalTickets} ticket{totalTickets > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            Receipt #{invoice.invoiceNumber}
          </p>
        </div>
      </div>
    </div>
  )
}
