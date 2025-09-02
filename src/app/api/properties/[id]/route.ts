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
      address,
      type,
      bedrooms,
      bathrooms,
      maxGuests,
      pricePerNight,
      description,
      amenities,
      isActive
    } = body

    const property = await prisma.property.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      )
    }

    // If only updating isActive status
    if (typeof isActive === 'boolean' && Object.keys(body).length === 1) {
      const updatedProperty = await prisma.property.update({
        where: { id: params.id },
        data: { isActive },
        include: {
          _count: {
            select: {
              reservations: true,
              transactions: true
            }
          }
        }
      })
      return NextResponse.json(updatedProperty)
    }

    // Full update
    if (!name || !address || !type) {
      return NextResponse.json(
        { error: 'Name, address, and type are required' },
        { status: 400 }
      )
    }

    const updatedProperty = await prisma.property.update({
      where: { id: params.id },
      data: {
        name,
        address,
        type,
        bedrooms: bedrooms || null,
        bathrooms: bathrooms || null,
        maxGuests: maxGuests || null,
        pricePerNight: pricePerNight || null,
        description: description || null,
        amenities: amenities || [],
        isActive: isActive !== undefined ? isActive : property.isActive
      },
      include: {
        _count: {
          select: {
            reservations: true,
            transactions: true
          }
        }
      }
    })

    return NextResponse.json(updatedProperty)
  } catch (error) {
    console.error('Error updating property:', error)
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

    const property = await prisma.property.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      )
    }

    // Check if property has associated reservations or transactions
    const associatedRecords = await prisma.property.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            reservations: true,
            transactions: true
          }
        }
      }
    })

    if (associatedRecords && 
        (associatedRecords._count.reservations > 0 || associatedRecords._count.transactions > 0)) {
      return NextResponse.json(
        { error: 'Cannot delete property with associated reservations or transactions' },
        { status: 400 }
      )
    }

    await prisma.property.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting property:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}