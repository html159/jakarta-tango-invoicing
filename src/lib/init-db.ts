import { prisma } from './db'
import bcrypt from 'bcryptjs'

export async function initializeDatabase() {
  try {
    // Check if users already exist
    const existingUsers = await prisma.user.findMany()
    
    if (existingUsers.length === 0) {
      // Create admin users
      const adminPassword = await bcrypt.hash('ganchoboleo', 10)
      const salesPassword = await bcrypt.hash('tango', 10)

      await prisma.user.createMany({
        data: [
          {
            username: 'admin',
            password: adminPassword,
            role: 'ADMIN',
          },
          {
            username: 'sales',
            password: salesPassword,
            role: 'SALES',
          },
        ],
      })

      // Create default pricing options
      await prisma.pricingOption.createMany({
        data: [
          {
            id: 'single-day',
            name: 'Single Day Entry',
            description: 'Access to one day of Jakarta Tango Marathon',
            ticketType: 'SINGLE_DAY',
            priceUSD: 50,
            priceIDR: 750000,
            isActive: true,
          },
          {
            id: 'three-day',
            name: 'Three Day Entry',
            description: 'Full access to all three days of Jakarta Tango Marathon',
            ticketType: 'THREE_DAY',
            priceUSD: 120,
            priceIDR: 1800000,
            isActive: true,
          },
        ],
      })

      // Create default settings
      await prisma.settings.create({
        data: {
          key: 'payment_info',
          value: `SUZY HERAWATI
Bank Central Asia (BCA)
123-456-789-0
Swift code: CENAIDJA`,
        },
      })

      console.log('Database initialized successfully!')
      return true
    }
    
    return false
  } catch (error) {
    console.error('Database initialization error:', error)
    return false
  }
}
