import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const setting = await prisma.appSetting.findUnique({
      where: { key: 'exchange_rate_usd_cop' }
    })

    const rate = setting ? parseFloat(setting.value) : 4200

    return NextResponse.json({ rate })
  } catch (error) {
    console.error('Error getting exchange rate:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { rate } = body

    if (typeof rate !== 'number' || rate <= 0) {
      return NextResponse.json(
        { error: 'Invalid exchange rate' },
        { status: 400 }
      )
    }

    await prisma.appSetting.upsert({
      where: { key: 'exchange_rate_usd_cop' },
      update: { 
        value: rate.toString(),
        updatedAt: new Date()
      },
      create: {
        key: 'exchange_rate_usd_cop',
        value: rate.toString(),
        description: 'Tasa de cambio USD a COP'
      }
    })

    return NextResponse.json({ 
      success: true, 
      rate,
      message: 'Exchange rate updated successfully' 
    })
  } catch (error) {
    console.error('Error updating exchange rate:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}