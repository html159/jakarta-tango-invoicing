import { NextResponse } from 'next/server'
import { initializeDatabase } from '@/lib/init-db'

export async function POST() {
  try {
    const initialized = await initializeDatabase()
    
    if (initialized) {
      return NextResponse.json({ 
        message: 'Database initialized successfully',
        initialized: true 
      })
    } else {
      return NextResponse.json({ 
        message: 'Database already initialized',
        initialized: false 
      })
    }
  } catch (error) {
    console.error('Initialization error:', error)
    return NextResponse.json(
      { error: 'Failed to initialize database' },
      { status: 500 }
    )
  }
}
