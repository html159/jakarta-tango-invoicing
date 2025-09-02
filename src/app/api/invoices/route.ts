import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { addDays } from 'date-fns'
import { CreateInvoiceRequest } from '@/types/invoice'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const invoices = await prisma.invoice.findMany({
      include: {
        customer: true,
        items: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(invoices)
  } catch (error) {
    console.error('Error fetching invoices:', error)
    return NextResponse.json(
      { error: 'Failed to fetch invoices' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: CreateInvoiceRequest = await request.json()
    const {
      customerName,
      customerPhone,
      customerEmail,
      customerCountry,
      currency,
      items,
      remarks,
      paymentInfo,
    } = body

    // Generate invoice number
    const invoiceCount = await prisma.invoice.count()
    const invoiceNumber = `JTM-${String(invoiceCount + 1).padStart(4, '0')}`

    // Calculate total amount
    const totalAmount = items.reduce((total: number, item) => {
      return total + (item.quantity * item.unitPrice)
    }, 0)

    const issueDate = new Date()
    const dueDate = addDays(issueDate, 3)

    // Create or find customer
    let customer = await prisma.customer.findFirst({
      where: {
        OR: [
          { email: customerEmail },
          { name: customerName, phone: customerPhone },
        ],
      },
    })

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          name: customerName,
          phone: customerPhone,
          email: customerEmail,
          country: customerCountry,
        },
      })
    }

    // Create invoice
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        customerId: customer.id,
        issueDate,
        dueDate,
        totalAmount,
        currency,
        remarks,
        paymentInfo,
        items: {
          create: items.map((item) => ({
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

    return NextResponse.json(invoice)
  } catch (error) {
    console.error('Error creating invoice:', error)
    return NextResponse.json(
      { error: 'Failed to create invoice' },
      { status: 500 }
    )
  }
}
