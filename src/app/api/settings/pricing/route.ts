import { NextRequest, NextResponse } from 'next/server'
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

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    
    const pricingOption = await prisma.pricingOption.create({
      data: {
        name: data.name,
        description: data.description,
        ticketType: data.ticketType,
        priceUSD: data.priceUSD,
        priceIDR: data.priceIDR,
        isActive: true,
      },
    })

    return NextResponse.json(pricingOption)
  } catch (error) {
    console.error('Error creating pricing option:', error)
    return NextResponse.json(
      { error: 'Failed to create pricing option' },
      { status: 500 }
    )
  }
}
