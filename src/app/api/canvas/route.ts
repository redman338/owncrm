import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const canvases = await prisma.businessCanvas.findMany({
      where: { 
        userId: user.id
      },
      orderBy: { updatedAt: 'desc' }
    })

    return NextResponse.json(canvases)
  } catch (error) {
    console.error('Error fetching canvases:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await request.json()
    const {
      name,
      keyPartners = [],
      keyActivities = [],
      keyResources = [],
      valuePropositions = [],
      customerRelationships = [],
      channels = [],
      customerSegments = [],
      costStructure = [],
      revenueStreams = []
    } = body

    const canvas = await prisma.businessCanvas.create({
      data: {
        name: name || 'Mi Modelo de Negocio',
        userId: user.id,
        keyPartners,
        keyActivities,
        keyResources,
        valuePropositions,
        customerRelationships,
        channels,
        customerSegments,
        costStructure,
        revenueStreams
      }
    })

    return NextResponse.json(canvas)
  } catch (error) {
    console.error('Error creating canvas:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}