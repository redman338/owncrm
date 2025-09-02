#!/usr/bin/env node

/**
 * Script para crear usuario en SQLite
 */

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function createUser() {
  try {
    console.log('🔍 Creando usuario en SQLite...')
    
    // Crear usuario
    const user = await prisma.user.upsert({
      where: { email: 'admin@owncrm.com' },
      update: {},
      create: {
        name: 'Admin User',
        email: 'admin@owncrm.com',
        password: await bcrypt.hash('admin123', 10),
        emailVerified: new Date(),
      },
    })

    console.log('✅ Usuario creado:', {
      id: user.id,
      name: user.name,
      email: user.email,
      hasPassword: !!user.password
    })

    // Crear cuenta de autenticación
    const account = await prisma.account.upsert({
      where: {
        provider_providerAccountId: {
          provider: 'credentials',
          providerAccountId: 'admin@owncrm.com'
        }
      },
      update: {},
      create: {
        userId: user.id,
        type: 'credentials',
        provider: 'credentials',
        providerAccountId: 'admin@owncrm.com'
      }
    })

    console.log('✅ Cuenta creada:', {
      id: account.id,
      type: account.type,
      provider: account.provider
    })

    // Crear sesión
    const session = await prisma.session.create({
      data: {
        sessionToken: 'admin_session_' + Date.now(),
        userId: user.id,
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 días
      }
    })

    console.log('✅ Sesión creada:', {
      id: session.id,
      expires: session.expires
    })

    // Crear categorías básicas
    const categories = [
      {
        name: 'Business Income',
        description: 'Revenue from business operations',
        color: '#22c55e',
        isSystem: false,
        userId: user.id
      },
      {
        name: 'Business Expenses',
        description: 'Costs related to business operations',
        color: '#ef4444',
        isSystem: false,
        userId: user.id
      }
    ]

    for (const categoryData of categories) {
      const category = await prisma.category.upsert({
        where: { name: categoryData.name },
        update: {},
        create: categoryData
      })
      console.log('✅ Categoría creada:', category.name)
    }

    // Crear transacciones de ejemplo
    const transactions = [
      {
        amount: 2500.00,
        type: 'INCOME',
        description: 'Consulting Services - Project Alpha',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 días atrás
        userId: user.id,
        categoryId: (await prisma.category.findFirst({ where: { name: 'Business Income' } }))?.id,
        tags: JSON.stringify(['consulting', 'project-alpha']),
        isRecurring: false
      },
      {
        amount: 150.00,
        type: 'EXPENSE',
        description: 'Software Subscription - Adobe Creative Suite',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 días atrás
        userId: user.id,
        categoryId: (await prisma.category.findFirst({ where: { name: 'Business Expenses' } }))?.id,
        tags: JSON.stringify(['software', 'subscription', 'adobe']),
        isRecurring: true
      }
    ]

    for (const transactionData of transactions) {
      const transaction = await prisma.transaction.create({
        data: transactionData
      })
      console.log('✅ Transacción creada:', transaction.description, '- $' + transaction.amount)
    }

    console.log('🎉 Usuario y datos de ejemplo creados exitosamente!')
    console.log('🔑 Email: admin@owncrm.com')
    console.log('🔑 Contraseña: admin123')

  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  createUser()
}

module.exports = { createUser }
