import jsPDF from 'jspdf'
import QRCode from 'qrcode'
import { format } from 'date-fns'

interface InvoiceData {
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
    description: string
    quantity: number
    unitPrice: number
    totalPrice: number
    ticketType: 'SINGLE_DAY' | 'THREE_DAY'
  }>
}

export async function generateInvoicePDF(invoice: InvoiceData): Promise<Uint8Array> {
  const pdf = new jsPDF()
  
  // Header
  pdf.setFontSize(24)
  pdf.setFont('helvetica', 'bold')
  pdf.text('INVOICE', 20, 30)
  
  pdf.setFontSize(16)
  pdf.text('Jakarta Tango Marathon', 20, 45)
  
  // Invoice details
  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'normal')
  
  // Right side - Invoice info
  pdf.text(`Invoice #: ${invoice.invoiceNumber}`, 140, 30)
  pdf.text(`Issue Date: ${format(new Date(invoice.issueDate), 'MMM dd, yyyy')}`, 140, 40)
  pdf.text(`Due Date: ${format(new Date(invoice.dueDate), 'MMM dd, yyyy')}`, 140, 50)
  
  // Customer information
  pdf.setFontSize(14)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Bill To:', 20, 70)
  
  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'normal')
  let yPos = 80
  pdf.text(invoice.customer.name, 20, yPos)
  
  if (invoice.customer.phone) {
    yPos += 10
    pdf.text(`Phone: ${invoice.customer.phone}`, 20, yPos)
  }
  
  if (invoice.customer.email) {
    yPos += 10
    pdf.text(`Email: ${invoice.customer.email}`, 20, yPos)
  }
  
  if (invoice.customer.country) {
    yPos += 10
    pdf.text(`Country: ${invoice.customer.country}`, 20, yPos)
  }
  
  // Items table
  yPos += 30
  pdf.setFontSize(14)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Items:', 20, yPos)
  
  yPos += 15
  
  // Table headers
  pdf.setFontSize(10)
  pdf.text('Description', 20, yPos)
  pdf.text('Qty', 120, yPos)
  pdf.text('Unit Price', 140, yPos)
  pdf.text('Total', 170, yPos)
  
  // Table line
  yPos += 5
  pdf.line(20, yPos, 190, yPos)
  
  yPos += 10
  pdf.setFont('helvetica', 'normal')
  
  // Items
  invoice.items.forEach(item => {
    const description = item.ticketType === 'SINGLE_DAY' ? 'Single Day Entry' : 'Three Day Entry'
    pdf.text(description, 20, yPos)
    pdf.text(item.quantity.toString(), 120, yPos)
    pdf.text(formatCurrency(item.unitPrice, invoice.currency), 140, yPos)
    pdf.text(formatCurrency(item.totalPrice, invoice.currency), 170, yPos)
    yPos += 10
  })
  
  // Total line
  yPos += 5
  pdf.line(20, yPos, 190, yPos)
  yPos += 15
  
  pdf.setFontSize(14)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Total Amount:', 140, yPos)
  pdf.text(formatCurrency(invoice.totalAmount, invoice.currency), 170, yPos)
  
  // Payment information
  if (invoice.paymentInfo) {
    yPos += 25
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Payment Information:', 20, yPos)
    
    yPos += 10
    pdf.setFont('helvetica', 'normal')
    const paymentLines = invoice.paymentInfo.split('\n')
    paymentLines.forEach(line => {
      pdf.text(line, 20, yPos)
      yPos += 8
    })
  }
  
  // Remarks
  if (invoice.remarks) {
    yPos += 15
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Remarks:', 20, yPos)
    
    yPos += 10
    pdf.setFont('helvetica', 'normal')
    const remarkLines = invoice.remarks.split('\n')
    remarkLines.forEach(line => {
      pdf.text(line, 20, yPos)
      yPos += 8
    })
  }
  
  return pdf.output('arraybuffer')
}

export async function generateReceiptPDF(invoice: InvoiceData, baseUrl: string): Promise<Uint8Array> {
  const pdf = new jsPDF()
  
  // Header
  pdf.setFontSize(24)
  pdf.setFont('helvetica', 'bold')
  pdf.text('RECEIPT', 20, 30)
  
  pdf.setFontSize(16)
  pdf.text('Jakarta Tango Marathon', 20, 45)
  
  // Receipt details
  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'normal')
  
  // Right side - Receipt info
  pdf.text(`Receipt #: ${invoice.invoiceNumber}`, 140, 30)
  pdf.text(`Payment Date: ${format(new Date(invoice.paidDate || new Date()), 'MMM dd, yyyy')}`, 140, 40)
  
  // Customer information
  pdf.setFontSize(14)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Customer:', 20, 70)
  
  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'normal')
  pdf.text(invoice.customer.name, 20, 85)
  
  // Items summary
  let yPos = 110
  pdf.setFontSize(14)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Tickets Purchased:', 20, yPos)
  
  yPos += 15
  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'normal')
  
  const ticketSummary = invoice.items.reduce((acc, item) => {
    const type = item.ticketType === 'SINGLE_DAY' ? 'Single Day' : 'Three Day'
    acc[type] = (acc[type] || 0) + item.quantity
    return acc
  }, {} as Record<string, number>)
  
  Object.entries(ticketSummary).forEach(([type, quantity]) => {
    pdf.text(`${type}: ${quantity} ticket(s)`, 20, yPos)
    yPos += 10
  })
  
  // Total
  yPos += 10
  pdf.setFontSize(14)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Total Paid:', 20, yPos)
  pdf.text(formatCurrency(invoice.totalAmount, invoice.currency), 80, yPos)
  
  // Generate QR code for ticket verification
  try {
    const qrData = `${baseUrl}/verify/${invoice.id}`
    const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
      width: 100,
      margin: 1,
    })
    
    // Add QR code to PDF
    yPos += 30
    pdf.text('Scan for ticket verification:', 20, yPos)
    pdf.addImage(qrCodeDataUrl, 'PNG', 20, yPos + 5, 30, 30)
    
    // Add verification URL as text
    pdf.setFontSize(8)
    pdf.text(qrData, 55, yPos + 25)
  } catch (error) {
    console.error('Error generating QR code:', error)
  }
  
  return pdf.output('arraybuffer')
}

function formatCurrency(amount: number, currency: 'USD' | 'IDR'): string {
  return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'id-ID', {
    style: 'currency',
    currency: currency,
  }).format(amount)
}
