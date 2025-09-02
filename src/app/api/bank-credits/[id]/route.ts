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
      bankName,
      creditType,
      initialAmount,
      currentBalance,
      currency = 'COP',
      interestRate,
      termMonths,
      monthlyPayment,
      startDate,
      endDate,
      description
    } = body

    // Validation
    if (!bankName || !creditType || !initialAmount || !currentBalance || 
        !interestRate || !termMonths || !monthlyPayment || !startDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const bankCredit = await prisma.bankCredit.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!bankCredit) {
      return NextResponse.json(
        { error: 'Bank credit not found' },
        { status: 404 }
      )
    }

    const updatedBankCredit = await prisma.bankCredit.update({
      where: { id: params.id },
      data: {
        bankName,
        creditType,
        initialAmount,
        currentBalance,
        currency,
        interestRate,
        termMonths,
        monthlyPayment,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        description: description || null
      }
    })

    return NextResponse.json(updatedBankCredit)
  } catch (error) {
    console.error('Error updating bank credit:', error)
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

    const bankCredit = await prisma.bankCredit.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!bankCredit) {
      return NextResponse.json(
        { error: 'Bank credit not found' },
        { status: 404 }
      )
    }

    await prisma.bankCredit.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting bank credit:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}