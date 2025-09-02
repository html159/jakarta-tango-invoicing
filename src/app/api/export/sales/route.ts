import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import * as XLSX from 'xlsx'
import { format } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const format_type = searchParams.get('format') || 'xlsx'

    let dateFilter = {}
    if (startDate && endDate) {
      dateFilter = {
        issueDate: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      }
    }

    const invoices = await prisma.invoice.findMany({
      where: dateFilter,
      include: {
        customer: true,
        items: true,
      },
      orderBy: {
        issueDate: 'desc',
      },
    })

    // Prepare data for export
    const salesData = invoices.map(invoice => ({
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
      'Items': invoice.items.map(item => 
        `${item.description} (${item.quantity}x ${item.unitPrice})`
      ).join('; '),
    }))

    // Summary data
    const summaryData = [
      {
        'Metric': 'Total Revenue USD',
        'Value': invoices
          .filter(inv => inv.currency === 'USD')
          .reduce((sum, inv) => sum + inv.totalAmount, 0),
      },
      {
        'Metric': 'Total Revenue IDR',
        'Value': invoices
          .filter(inv => inv.currency === 'IDR')
          .reduce((sum, inv) => sum + inv.totalAmount, 0),
      },
      {
        'Metric': 'Total Income USD',
        'Value': invoices
          .filter(inv => inv.currency === 'USD' && inv.isPaid)
          .reduce((sum, inv) => sum + inv.totalAmount, 0),
      },
      {
        'Metric': 'Total Income IDR',
        'Value': invoices
          .filter(inv => inv.currency === 'IDR' && inv.isPaid)
          .reduce((sum, inv) => sum + inv.totalAmount, 0),
      },
      {
        'Metric': 'Total Receivables USD',
        'Value': invoices
          .filter(inv => inv.currency === 'USD' && !inv.isPaid)
          .reduce((sum, inv) => sum + inv.totalAmount, 0),
      },
      {
        'Metric': 'Total Receivables IDR',
        'Value': invoices
          .filter(inv => inv.currency === 'IDR' && !inv.isPaid)
          .reduce((sum, inv) => sum + inv.totalAmount, 0),
      },
    ]

    if (format_type === 'csv') {
      // Convert to CSV
      const csvData = salesData.map(row => 
        Object.values(row).map(value => 
          typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        ).join(',')
      ).join('\n')
      
      const csvHeader = Object.keys(salesData[0] || {}).join(',')
      const csvContent = csvHeader + '\n' + csvData

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="sales-report-${format(new Date(), 'yyyy-MM-dd')}.csv"`,
        },
      })
    } else {
      // Create Excel workbook
      const workbook = XLSX.utils.book_new()
      
      // Sales data sheet
      const salesWorksheet = XLSX.utils.json_to_sheet(salesData)
      XLSX.utils.book_append_sheet(workbook, salesWorksheet, 'Sales Data')
      
      // Summary sheet
      const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData)
      XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Summary')

      const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

      return new NextResponse(excelBuffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="sales-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx"`,
        },
      })
    }
  } catch (error) {
    console.error('Error exporting sales data:', error)
    return NextResponse.json(
      { error: 'Failed to export sales data' },
      { status: 500 }
    )
  }
}
