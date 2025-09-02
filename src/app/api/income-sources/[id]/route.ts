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
    const { name, description, typeId } = body

    if (!name || !typeId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const incomeSource = await prisma.incomeSource.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!incomeSource) {
      return NextResponse.json(
        { error: 'Income source not found' },
        { status: 404 }
      )
    }

    const updatedIncomeSource = await prisma.incomeSource.update({
      where: { id: params.id },
      data: {
        name,
        description: description || null,
        typeId
      },
      include: {
        type: true
      }
    })

    return NextResponse.json(updatedIncomeSource)
  } catch (error) {
    console.error('Error updating income source:', error)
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

    const incomeSource = await prisma.incomeSource.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!incomeSource) {
      return NextResponse.json(
        { error: 'Income source not found' },
        { status: 404 }
      )
    }

    await prisma.incomeSource.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting income source:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}