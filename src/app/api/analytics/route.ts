import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || '6months'

    // Calculate date range based on period
    let startDate: Date | undefined
    const now = new Date()
    
    switch (period) {
      case '1month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate())
        break
      case '3months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate())
        break
      case '6months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate())
        break
      case '1year':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
        break
      case 'all':
      default:
        startDate = undefined
    }

    const whereClause = {
      userId: user.id,
      ...(startDate && { date: { gte: startDate } })
    }

    // Get transactions data
    const [
      incomeTransactions,
      expenseTransactions,
      allTransactions,
      bankCredits,
      clients,
      properties,
      incomeSources
    ] = await Promise.all([
      // Income transactions
      prisma.transaction.findMany({
        where: {
          ...whereClause,
          type: 'INCOME'
        },
        include: {
          incomeSource: true,
          client: true
        }
      }),
      
      // Expense transactions
      prisma.transaction.findMany({
        where: {
          ...whereClause,
          type: 'EXPENSE'
        },
        include: {
          category: true,
          client: true
        }
      }),

      // All transactions for monthly trends
      prisma.transaction.findMany({
        where: whereClause,
        orderBy: { date: 'asc' }
      }),

      // Bank credits for debt calculation
      prisma.bankCredit.findMany({
        where: { userId: user.id, isActive: true }
      }),

      // Clients count
      prisma.client.count({
        where: { userId: user.id }
      }),

      // Properties count
      prisma.property.count({
        where: { userId: user.id }
      }),

      // Income sources count
      prisma.incomeSource.count({
        where: { userId: user.id, isActive: true }
      })
    ])

    // Calculate financial metrics
    const totalIncome = incomeTransactions.reduce((sum, t) => {
      return sum + (t.currency === 'COP' ? t.amount : t.amount * 4150)
    }, 0)

    const totalExpenses = expenseTransactions.reduce((sum, t) => {
      return sum + (t.currency === 'COP' ? t.amount : t.amount * 4150)
    }, 0)

    const netProfit = totalIncome - totalExpenses

    const totalDebt = bankCredits.reduce((sum, credit) => {
      return sum + (credit.currency === 'COP' ? credit.currentBalance.toNumber() : credit.currentBalance.toNumber() * 4150)
    }, 0)

    const totalMonthlyPayments = bankCredits.reduce((sum, credit) => {
      return sum + (credit.currency === 'COP' ? credit.monthlyPayment.toNumber() : credit.monthlyPayment.toNumber() * 4150)
    }, 0)

    // Calculate income by source
    const incomeBySource = incomeTransactions.reduce((acc, t) => {
      const sourceName = t.incomeSource?.name || 'Otros'
      const amount = t.currency === 'COP' ? t.amount : t.amount * 4150
      
      if (!acc[sourceName]) {
        acc[sourceName] = 0
      }
      acc[sourceName] += amount
      return acc
    }, {} as Record<string, number>)

    const incomeBySourceArray = Object.entries(incomeBySource).map(([source, amount]) => ({
      source,
      amount,
      percentage: totalIncome > 0 ? (amount / totalIncome) * 100 : 0
    })).sort((a, b) => b.amount - a.amount)

    // Calculate expenses by category
    const expensesByCategory = expenseTransactions.reduce((acc, t) => {
      const categoryName = t.category?.name || 'Sin categoría'
      const amount = t.currency === 'COP' ? t.amount : t.amount * 4150
      
      if (!acc[categoryName]) {
        acc[categoryName] = 0
      }
      acc[categoryName] += amount
      return acc
    }, {} as Record<string, number>)

    const expensesByCategoryArray = Object.entries(expensesByCategory).map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0
    })).sort((a, b) => b.amount - a.amount)

    // Calculate monthly trends
    const monthlyData = allTransactions.reduce((acc, t) => {
      const monthYear = new Date(t.date).toLocaleDateString('es-CO', { month: 'short', year: 'numeric' })
      const amount = t.currency === 'COP' ? t.amount : t.amount * 4150
      
      if (!acc[monthYear]) {
        acc[monthYear] = { income: 0, expenses: 0 }
      }
      
      if (t.type === 'INCOME') {
        acc[monthYear].income += amount
      } else {
        acc[monthYear].expenses += amount
      }
      
      return acc
    }, {} as Record<string, { income: number; expenses: number }>)

    const monthlyTrends = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      income: data.income,
      expenses: data.expenses,
      profit: data.income - data.expenses
    })).slice(-6) // Last 6 months

    // Calculate top clients
    const clientTransactions = [...incomeTransactions, ...expenseTransactions].reduce((acc, t) => {
      if (!t.client) return acc
      
      const clientName = t.client.name
      const amount = Math.abs(t.currency === 'COP' ? t.amount : t.amount * 4150)
      
      if (!acc[clientName]) {
        acc[clientName] = { totalAmount: 0, totalTransactions: 0 }
      }
      
      acc[clientName].totalAmount += amount
      acc[clientName].totalTransactions += 1
      
      return acc
    }, {} as Record<string, { totalAmount: number; totalTransactions: number }>)

    const topClients = Object.entries(clientTransactions).map(([name, data]) => ({
      name,
      ...data
    })).sort((a, b) => b.totalAmount - a.totalAmount).slice(0, 5)

    const analytics = {
      totalIncome,
      totalExpenses,
      netProfit,
      totalDebt,
      totalMonthlyPayments,
      clientsCount: clients,
      propertiesCount: properties,
      incomeSources,
      monthlyTrends,
      incomeBySource: incomeBySourceArray,
      expensesByCategory: expensesByCategoryArray,
      topClients
    }

    return NextResponse.json(analytics)
  } catch (error) {
    console.error('Error generating analytics:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}