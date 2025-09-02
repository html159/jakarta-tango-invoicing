import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: true,
        items: true,
      },
    })

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    return NextResponse.json(invoice)
  } catch (error) {
    console.error('Error fetching invoice:', error)
    return NextResponse.json(
      { error: 'Failed to fetch invoice' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { isPaid, paidDate, remarks } = body

    const { id } = await params
    // Get current invoice for audit log
    const currentInvoice = await prisma.invoice.findUnique({
      where: { id },
    })

    if (!currentInvoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    const updateData: {
      isPaid?: boolean
      paidDate?: Date | null
      remarks?: string
    } = {}
    if (typeof isPaid === 'boolean') {
      updateData.isPaid = isPaid
      updateData.paidDate = isPaid ? (paidDate ? new Date(paidDate) : new Date()) : null
    }
    if (remarks !== undefined) {
      updateData.remarks = remarks
    }

    // Update invoice
    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
        items: true,
      },
    })

    // Create audit log
    if (typeof isPaid === 'boolean' && isPaid !== currentInvoice.isPaid) {
      await prisma.auditLog.create({
        data: {
          invoiceId: id,
          action: 'PAYMENT_STATUS_CHANGED',
          oldValue: currentInvoice.isPaid ? 'Paid' : 'Unpaid',
          newValue: isPaid ? 'Paid' : 'Unpaid',
          userId: session.user.id,
        },
      })
    }

    return NextResponse.json(updatedInvoice)
  } catch (error) {
    console.error('Error updating invoice:', error)
    return NextResponse.json(
      { error: 'Failed to update invoice' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      customerName,
      customerPhone,
      customerEmail,
      customerCountry,
      currency,
      items,
      remarks,
      paymentInfo,
      isPaid,
    } = body

    const { id } = await params
    // Get current invoice for audit log
    const currentInvoice = await prisma.invoice.findUnique({
      where: { id },
      include: { customer: true, items: true },
    })

    if (!currentInvoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    // Calculate new total amount
    const totalAmount = items.reduce((total: number, item: { quantity: number; unitPrice: number }) => {
      return total + (item.quantity * item.unitPrice)
    }, 0)

    // Update customer
    await prisma.customer.update({
      where: { id: currentInvoice.customerId },
      data: {
        name: customerName,
        phone: customerPhone,
        email: customerEmail,
        country: customerCountry,
      },
    })

    // Delete existing items and create new ones
    await prisma.invoiceItem.deleteMany({
      where: { invoiceId: params.id },
    })

    // Update invoice
    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: {
        totalAmount,
        currency,
        remarks,
        paymentInfo,
        isPaid,
        paidDate: isPaid ? (currentInvoice.isPaid ? currentInvoice.paidDate : new Date()) : null,
        items: {
          create: items.map((item: { ticketType: 'SINGLE_DAY' | 'THREE_DAY'; quantity: number; unitPrice: number }) => ({
            description: item.ticketType === 'SINGLE_DAY' ? 'Single Day Entry' : 'Three Day Entry',
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.quantity * item.unitPrice,
            ticketType: item.ticketType,
          })),
        },
      },
      include: {
        customer: true,
        items: true,
      },
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        invoiceId: params.id,
        action: 'INVOICE_UPDATED',
        oldValue: JSON.stringify({
          totalAmount: currentInvoice.totalAmount,
          currency: currentInvoice.currency,
        }),
        newValue: JSON.stringify({
          totalAmount: totalAmount,
          currency: currency,
        }),
        userId: session.user.id,
      },
    })

    return NextResponse.json(updatedInvoice)
  } catch (error) {
    console.error('Error updating invoice:', error)
    return NextResponse.json(
      { error: 'Failed to update invoice' },
      { status: 500 }
    )
  }
}
