import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    
    const pricingOption = await prisma.pricingOption.update({
      where: { id: params.id },
      data: {
        name: data.name,
        description: data.description,
        ticketType: data.ticketType,
        priceUSD: data.priceUSD,
        priceIDR: data.priceIDR,
      },
    })

    return NextResponse.json(pricingOption)
  } catch (error) {
    console.error('Error updating pricing option:', error)
    return NextResponse.json(
      { error: 'Failed to update pricing option' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.pricingOption.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting pricing option:', error)
    return NextResponse.json(
      { error: 'Failed to delete pricing option' },
      { status: 500 }
    )
  }
}
