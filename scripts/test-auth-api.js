#!/usr/bin/env node

/**
 * Script para probar la autenticación desde la aplicación
 * Ejecutar con: node scripts/test-auth-api.js
 */

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function testAuthentication() {
  try {
    console.log('🔍 Probando conexión a la base de datos...')
    
    // 1. Probar conexión
    await prisma.$connect()
    console.log('✅ Conexión a la base de datos exitosa')
    
    // 2. Buscar usuario admin
    console.log('🔍 Buscando usuario admin...')
    const user = await prisma.user.findUnique({
      where: {
        email: 'admin@owncrm.com'
      }
    })
    
    if (!user) {
      console.log('❌ Usuario admin no encontrado')
      return
    }
    
    console.log('✅ Usuario encontrado:', {
      id: user.id,
      name: user.name,
      email: user.email,
      hasPassword: !!user.password,
      emailVerified: !!user.emailVerified
    })
    
    // 3. Probar verificación de contraseña
    if (user.password) {
      console.log('🔍 Probando verificación de contraseña...')
      const testPassword = 'admin123'
      const isValid = await bcrypt.compare(testPassword, user.password)
      console.log('✅ Verificación de contraseña:', isValid ? 'VÁLIDA' : 'INVÁLIDA')
    } else {
      console.log('⚠️  Usuario sin contraseña configurada')
    }
    
    // 4. Verificar cuenta de autenticación
    console.log('🔍 Verificando cuenta de autenticación...')
    const account = await prisma.account.findFirst({
      where: {
        userId: user.id,
        provider: 'credentials'
      }
    })
    
    if (account) {
      console.log('✅ Cuenta de autenticación encontrada:', {
        id: account.id,
        type: account.type,
        provider: account.provider
      })
    } else {
      console.log('❌ Cuenta de autenticación no encontrada')
    }
    
    // 5. Verificar sesión activa
    console.log('🔍 Verificando sesión activa...')
    const session = await prisma.session.findFirst({
      where: {
        userId: user.id,
        expires: {
          gt: new Date()
        }
      }
    })
    
    if (session) {
      console.log('✅ Sesión activa encontrada:', {
        id: session.id,
        expires: session.expires,
        isActive: session.expires > new Date()
      })
    } else {
      console.log('❌ No hay sesión activa')
    }
    
    // 6. Simular proceso de autenticación
    console.log('🔍 Simulando proceso de autenticación...')
    const credentials = {
      email: 'admin@owncrm.com',
      password: 'admin123'
    }
    
    const authUser = await prisma.user.findUnique({
      where: {
        email: credentials.email
      }
    })
    
    if (!authUser) {
      console.log('❌ Usuario no encontrado en autenticación')
      return
    }
    
    let authResult = false
    if (authUser.password) {
      authResult = await bcrypt.compare(credentials.password, authUser.password)
    } else {
      console.log('⚠️  Usuario sin contraseña, permitiendo acceso')
      authResult = true
    }
    
    console.log('✅ Resultado de autenticación:', authResult ? 'EXITOSA' : 'FALLIDA')
    
    if (authResult) {
      console.log('🎉 Usuario autenticado correctamente:', {
        id: authUser.id,
        email: authUser.email,
        name: authUser.name
      })
    }
    
  } catch (error) {
    console.error('❌ Error durante la prueba:', error.message)
    console.error('Stack trace:', error.stack)
  } finally {
    await prisma.$disconnect()
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  testAuthentication()
}

module.exports = { testAuthentication }
