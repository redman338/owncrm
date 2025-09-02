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
      email,
      phone,
      company,
      address,
      notes,
      isActive
    } = body

    const client = await prisma.client.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!client) {
      return NextResponse.json(
        { error: 'Client not found' },
        { status: 404 }
      )
    }

    // If only updating isActive status
    if (typeof isActive === 'boolean' && Object.keys(body).length === 1) {
      const updatedClient = await prisma.client.update({
        where: { id: params.id },
        data: { isActive },
        include: {
          _count: {
            select: {
              transactions: true,
              projects: true
            }
          }
        }
      })
      return NextResponse.json(updatedClient)
    }

    // Full update
    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    const updatedClient = await prisma.client.update({
      where: { id: params.id },
      data: {
        name,
        email: email || null,
        phone: phone || null,
        company: company || null,
        address: address || null,
        notes: notes || null,
        isActive: isActive !== undefined ? isActive : client.isActive
      },
      include: {
        _count: {
          select: {
            transactions: true,
            projects: true
          }
        }
      }
    })

    return NextResponse.json(updatedClient)
  } catch (error) {
    console.error('Error updating client:', error)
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

    const client = await prisma.client.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!client) {
      return NextResponse.json(
        { error: 'Client not found' },
        { status: 404 }
      )
    }

    // Check if client has associated transactions or projects
    const associatedRecords = await prisma.client.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            transactions: true,
            projects: true
          }
        }
      }
    })

    if (associatedRecords && 
        (associatedRecords._count.transactions > 0 || associatedRecords._count.projects > 0)) {
      return NextResponse.json(
        { error: 'Cannot delete client with associated transactions or projects' },
        { status: 400 }
      )
    }

    await prisma.client.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting client:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}