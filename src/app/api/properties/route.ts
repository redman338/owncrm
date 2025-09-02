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

    const properties = await prisma.property.findMany({
      where: { 
        userId: user.id
      },
      include: {
        _count: {
          select: {
            reservations: true,
            transactions: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(properties)
  } catch (error) {
    console.error('Error fetching properties:', error)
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
      address,
      type,
      bedrooms,
      bathrooms,
      maxGuests,
      pricePerNight,
      description,
      amenities = []
    } = body

    // Validation
    if (!name || !address || !type) {
      return NextResponse.json(
        { error: 'Name, address, and type are required' },
        { status: 400 }
      )
    }

    const property = await prisma.property.create({
      data: {
        name,
        address,
        type,
        bedrooms: bedrooms || null,
        bathrooms: bathrooms || null,
        maxGuests: maxGuests || null,
        pricePerNight: pricePerNight || null,
        description: description || null,
        amenities: amenities,
        userId: user.id,
        isActive: true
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

    return NextResponse.json(property)
  } catch (error) {
    console.error('Error creating property:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}