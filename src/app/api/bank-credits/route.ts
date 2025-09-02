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

    const bankCredits = await prisma.bankCredit.findMany({
      where: { 
        userId: user.id
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(bankCredits)
  } catch (error) {
    console.error('Error fetching bank credits:', error)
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

    if (typeof initialAmount !== 'number' || initialAmount <= 0 ||
        typeof currentBalance !== 'number' || currentBalance < 0 ||
        typeof interestRate !== 'number' || interestRate < 0 ||
        typeof termMonths !== 'number' || termMonths <= 0 ||
        typeof monthlyPayment !== 'number' || monthlyPayment <= 0) {
      return NextResponse.json(
        { error: 'Invalid numeric values' },
        { status: 400 }
      )
    }

    const bankCredit = await prisma.bankCredit.create({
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
        userId: user.id,
        description: description || null,
        isActive: true
      }
    })

    return NextResponse.json(bankCredit)
  } catch (error) {
    console.error('Error creating bank credit:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}