import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all invoices with aggregations
    const invoices = await prisma.invoice.findMany({
      include: {
        items: true,
      },
    })

    // Calculate stats
    const stats = {
      totalRevenueUSD: 0,
      totalRevenueIDR: 0,
      totalIncomeUSD: 0,
      totalIncomeIDR: 0,
      totalReceivablesUSD: 0,
      totalReceivablesIDR: 0,
      unpaidInvoicesCount: 0,
      totalInvoicesCount: invoices.length,
    }

    invoices.forEach(invoice => {
      if (invoice.currency === 'USD') {
        stats.totalRevenueUSD += invoice.totalAmount
        if (invoice.isPaid) {
          stats.totalIncomeUSD += invoice.totalAmount
        } else {
          stats.totalReceivablesUSD += invoice.totalAmount
          stats.unpaidInvoicesCount++
        }
      } else {
        stats.totalRevenueIDR += invoice.totalAmount
        if (invoice.isPaid) {
          stats.totalIncomeIDR += invoice.totalAmount
        } else {
          stats.totalReceivablesIDR += invoice.totalAmount
          if (invoice.currency === 'IDR') {
            // Only count once for unpaid invoices
          }
        }
      }
    })

    // Count unpaid invoices properly
    stats.unpaidInvoicesCount = invoices.filter(inv => !inv.isPaid).length

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
}
