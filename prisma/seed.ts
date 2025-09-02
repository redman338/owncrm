import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create a default user for testing
  const hashedPassword = await bcrypt.hash('password123', 10)
  
  const user = await prisma.user.upsert({
    where: { email: 'admin@owncrm.com' },
    update: {},
    create: {
      email: 'admin@owncrm.com',
      name: 'Admin User',
      password: hashedPassword,
    },
  })

  console.log('Created user:', user)

  // Create basic categories
  const incomeCategory = await prisma.category.upsert({
    where: { name: 'Income' },
    update: {},
    create: {
      name: 'Income',
      description: 'All income sources',
      color: '#10B981',
      isSystem: true,
    },
  })

  const expenseCategory = await prisma.category.upsert({
    where: { name: 'Expenses' },
    update: {},
    create: {
      name: 'Expenses',
      description: 'All expense categories',
      color: '#EF4444',
      isSystem: true,
    },
  })

  console.log('Created categories:', { incomeCategory, expenseCategory })

  // Create income source types
  const businessType = await prisma.incomeSourceType.upsert({
    where: { name: 'Personal Business' },
    update: {},
    create: {
      name: 'Personal Business',
      description: 'Revenue from personal business activities',
    },
  })

  const employmentType = await prisma.incomeSourceType.upsert({
    where: { name: 'Fixed Employment' },
    update: {},
    create: {
      name: 'Fixed Employment',
      description: 'Salary from regular employment',
    },
  })

  const freelancingType = await prisma.incomeSourceType.upsert({
    where: { name: 'Freelancing' },
    update: {},
    create: {
      name: 'Freelancing',
      description: 'Independent contractor work and services',
    },
  })

  const investmentType = await prisma.incomeSourceType.upsert({
    where: { name: 'Investments' },
    update: {},
    create: {
      name: 'Investments',
      description: 'Returns from stocks, bonds, and other investments',
    },
  })

  const rentalType = await prisma.incomeSourceType.upsert({
    where: { name: 'Rental Income' },
    update: {},
    create: {
      name: 'Rental Income',
      description: 'Income from property rentals',
    },
  })

  const consultingType = await prisma.incomeSourceType.upsert({
    where: { name: 'Consulting' },
    update: {},
    create: {
      name: 'Consulting',
      description: 'Professional consulting services',
    },
  })

  console.log('Created income source types:', { 
    businessType, 
    employmentType, 
    freelancingType, 
    investmentType, 
    rentalType, 
    consultingType 
  })

  // Create default exchange rate
  const exchangeRate = await prisma.appSetting.upsert({
    where: { key: 'exchange_rate_usd_cop' },
    update: {},
    create: {
      key: 'exchange_rate_usd_cop',
      value: '4200',
      description: 'Tasa de cambio de USD a COP'
    }
  })

  console.log('Created exchange rate:', exchangeRate)

  console.log('✅ Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })