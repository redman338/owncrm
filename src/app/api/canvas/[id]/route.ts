import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
      keyPartners,
      keyActivities,
      keyResources,
      valuePropositions,
      customerRelationships,
      channels,
      customerSegments,
      costStructure,
      revenueStreams
    } = body

    const canvas = await prisma.businessCanvas.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!canvas) {
      return NextResponse.json(
        { error: 'Canvas not found' },
        { status: 404 }
      )
    }

    const updatedCanvas = await prisma.businessCanvas.update({
      where: { id: params.id },
      data: {
        name: name || canvas.name,
        keyPartners: keyPartners || canvas.keyPartners,
        keyActivities: keyActivities || canvas.keyActivities,
        keyResources: keyResources || canvas.keyResources,
        valuePropositions: valuePropositions || canvas.valuePropositions,
        customerRelationships: customerRelationships || canvas.customerRelationships,
        channels: channels || canvas.channels,
        customerSegments: customerSegments || canvas.customerSegments,
        costStructure: costStructure || canvas.costStructure,
        revenueStreams: revenueStreams || canvas.revenueStreams
      }
    })

    return NextResponse.json(updatedCanvas)
  } catch (error) {
    console.error('Error updating canvas:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const canvas = await prisma.businessCanvas.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!canvas) {
      return NextResponse.json(
        { error: 'Canvas not found' },
        { status: 404 }
      )
    }

    await prisma.businessCanvas.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting canvas:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}