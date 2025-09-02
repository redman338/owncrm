import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const incomeSourceTypes = await prisma.incomeSourceType.findMany({
      orderBy: { name: 'asc' }
    })

    return NextResponse.json(incomeSourceTypes)
  } catch (error) {
    console.error('Error fetching income source types:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}