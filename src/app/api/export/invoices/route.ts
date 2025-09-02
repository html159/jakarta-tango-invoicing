import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import * as XLSX from 'xlsx'
import { format } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const format_type = searchParams.get('format') || 'xlsx'

    const invoices = await prisma.invoice.findMany({
      include: {
        customer: true,
        items: true,
      },
      orderBy: {
        issueDate: 'desc',
      },
    })

    // Prepare data for export
    const invoicesData = invoices.map(invoice => ({
      'Invoice Number': invoice.invoiceNumber,
      'Customer Name': invoice.customer.name,
      'Customer Email': invoice.customer.email || '',
      'Customer Phone': invoice.customer.phone || '',
      'Customer Country': invoice.customer.country || '',
      'Issue Date': format(new Date(invoice.issueDate), 'yyyy-MM-dd'),
      'Due Date': format(new Date(invoice.dueDate), 'yyyy-MM-dd'),
      'Total Amount': invoice.totalAmount,
      'Currency': invoice.currency,
      'Status': invoice.isPaid ? 'Paid' : 'Unpaid',
      'Paid Date': invoice.paidDate ? format(new Date(invoice.paidDate), 'yyyy-MM-dd') : '',
      'Remarks': invoice.remarks || '',
      'Single Day Tickets': invoice.items
        .filter(item => item.ticketType === 'SINGLE_DAY')
        .reduce((sum, item) => sum + item.quantity, 0),
      'Three Day Tickets': invoice.items
        .filter(item => item.ticketType === 'THREE_DAY')
        .reduce((sum, item) => sum + item.quantity, 0),
      'Total Tickets': invoice.items.reduce((sum, item) => sum + item.quantity, 0),
    }))

    if (format_type === 'csv') {
      // Convert to CSV
      const csvData = invoicesData.map(row => 
        Object.values(row).map(value => 
          typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        ).join(',')
      ).join('\n')
      
      const csvHeader = Object.keys(invoicesData[0] || {}).join(',')
      const csvContent = csvHeader + '\n' + csvData

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="invoices-${format(new Date(), 'yyyy-MM-dd')}.csv"`,
        },
      })
    } else {
      // Create Excel workbook
      const workbook = XLSX.utils.book_new()
      
      // Invoices data sheet
      const invoicesWorksheet = XLSX.utils.json_to_sheet(invoicesData)
      XLSX.utils.book_append_sheet(workbook, invoicesWorksheet, 'Invoices')

      const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

      return new NextResponse(excelBuffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="invoices-${format(new Date(), 'yyyy-MM-dd')}.xlsx"`,
        },
      })
    }
  } catch (error) {
    console.error('Error exporting invoices:', error)
    return NextResponse.json(
      { error: 'Failed to export invoices' },
      { status: 500 }
    )
  }
}
