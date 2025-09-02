import { PrismaClient, UserRole, TicketType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin users
  const adminPassword = await bcrypt.hash('ganchoboleo', 10)
  const salesPassword = await bcrypt.hash('tango', 10)

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: adminPassword,
      role: UserRole.ADMIN,
    },
  })

  await prisma.user.upsert({
    where: { username: 'sales' },
    update: {},
    create: {
      username: 'sales',
      password: salesPassword,
      role: UserRole.SALES,
    },
  })

  // Create default pricing options
  await prisma.pricingOption.upsert({
    where: { id: 'single-day' },
    update: {},
    create: {
      id: 'single-day',
      name: 'Single Day Entry',
      description: 'Access to one day of Jakarta Tango Marathon',
      ticketType: TicketType.SINGLE_DAY,
      priceUSD: 50,
      priceIDR: 750000,
      isActive: true,
    },
  })

  await prisma.pricingOption.upsert({
    where: { id: 'three-day' },
    update: {},
    create: {
      id: 'three-day',
      name: 'Three Day Entry',
      description: 'Full access to all three days of Jakarta Tango Marathon',
      ticketType: TicketType.THREE_DAY,
      priceUSD: 120,
      priceIDR: 1800000,
      isActive: true,
    },
  })

  // Create default settings
  await prisma.settings.upsert({
    where: { key: 'payment_info' },
    update: {},
    create: {
      key: 'payment_info',
      value: `SUZY HERAWATI
Bank Central Asia (BCA)
123-456-789-0
Swift code: CENAIDJA`,
    },
  })

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
