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

    const pricingOptions = await prisma.pricingOption.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        ticketType: 'asc',
      },
    })

    return NextResponse.json(pricingOptions)
  } catch (error) {
    console.error('Error fetching pricing options:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pricing options' },
      { status: 500 }
    )
  }
}
