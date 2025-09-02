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

    const setting = await prisma.settings.findUnique({
      where: { key: 'payment_info' },
    })

    if (!setting) {
      // Return default payment info
      return NextResponse.json({
        value: `SUZY HERAWATI
Bank Central Asia (BCA)
123-456-789-0
Swift code: CENAIDJA`
      })
    }

    return NextResponse.json(setting)
  } catch (error) {
    console.error('Error fetching payment info:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payment info' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { paymentInfo } = await request.json()

    const setting = await prisma.settings.upsert({
      where: { key: 'payment_info' },
      update: { value: paymentInfo },
      create: { key: 'payment_info', value: paymentInfo },
    })

    return NextResponse.json(setting)
  } catch (error) {
    console.error('Error updating payment info:', error)
    return NextResponse.json(
      { error: 'Failed to update payment info' },
      { status: 500 }
    )
  }
}