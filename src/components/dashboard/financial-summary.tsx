import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatCurrency, formatPercentage, calculateGrowthRate, getDateRange } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowUpIcon, ArrowDownIcon, DollarSign, TrendingUp, Wallet, CreditCard } from 'lucide-react'

async function getFinancialSummary(userId: string) {
  const currentMonth = getDateRange('month')
  const previousMonth = {
    from: new Date(currentMonth.from.getFullYear(), currentMonth.from.getMonth() - 1, 1),
    to: new Date(currentMonth.from.getFullYear(), currentMonth.from.getMonth(), 0, 23, 59, 59)
  }

  // Get current month transactions
  const currentTransactions = await prisma.transaction.aggregate({
    where: {
      userId,
      date: {
        gte: currentMonth.from,
        lte: currentMonth.to,
      },
    },
    _sum: {
      amount: true,
    },
    _count: true,
  })

  // Get current month income and expenses separately
  const currentIncome = await prisma.transaction.aggregate({
    where: {
      userId,
      type: 'INCOME',
      date: {
        gte: currentMonth.from,
        lte: currentMonth.to,
      },
    },
    _sum: {
      amount: true,
    },
  })

  const currentExpenses = await prisma.transaction.aggregate({
    where: {
      userId,
      type: 'EXPENSE',
      date: {
        gte: currentMonth.from,
        lte: currentMonth.to,
      },
    },
    _sum: {
      amount: true,
    },
  })

  // Get previous month for comparison
  const previousIncome = await prisma.transaction.aggregate({
    where: {
      userId,
      type: 'INCOME',
      date: {
        gte: previousMonth.from,
        lte: previousMonth.to,
      },
    },
    _sum: {
      amount: true,
    },
  })

  const previousExpenses = await prisma.transaction.aggregate({
    where: {
      userId,
      type: 'EXPENSE',
      date: {
        gte: previousMonth.from,
        lte: previousMonth.to,
      },
    },
    _sum: {
      amount: true,
    },
  })

  // Get total debt from bank credits
  const totalDebt = await prisma.bankCredit.aggregate({
    where: {
      userId,
      isActive: true,
    },
    _sum: {
      currentBalance: true,
    },
  })

  const income = Number(currentIncome._sum.amount || 0)
  const expenses = Number(currentExpenses._sum.amount || 0)
  const previousIncomeAmount = Number(previousIncome._sum.amount || 0)
  const previousExpensesAmount = Number(previousExpenses._sum.amount || 0)
  const debt = Number(totalDebt._sum.currentBalance || 0)
  const netProfit = income - expenses
  const previousNetProfit = previousIncomeAmount - previousExpensesAmount

  return {
    income,
    expenses,
    netProfit,
    debt,
    transactionCount: currentTransactions._count,
    incomeGrowth: calculateGrowthRate(income, previousIncomeAmount),
    expenseGrowth: calculateGrowthRate(expenses, previousExpensesAmount),
    profitGrowth: calculateGrowthRate(netProfit, previousNetProfit),
  }
}

export async function FinancialSummary() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.email) {
    return <div>Please sign in to view your financial summary.</div>
  }

  // Buscar el usuario por email para obtener el ID
  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) {
    return <div>User not found.</div>
  }

  const summary = await getFinancialSummary(user.id)

  const metrics = [
    {
      title: 'Total Income',
      value: summary.income,
      growth: summary.incomeGrowth,
      icon: DollarSign,
      color: 'text-green-600',
    },
    {
      title: 'Total Expenses',
      value: summary.expenses,
      growth: summary.expenseGrowth,
      icon: Wallet,
      color: 'text-red-600',
    },
    {
      title: 'Net Profit',
      value: summary.netProfit,
      growth: summary.profitGrowth,
      icon: TrendingUp,
      color: summary.netProfit >= 0 ? 'text-green-600' : 'text-red-600',
    },
    {
      title: 'Total Debt',
      value: summary.debt,
      growth: 0, // We don't track debt growth in this simple version
      icon: CreditCard,
      color: 'text-purple-600',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric) => {
        const Icon = metric.icon
        const isPositiveGrowth = metric.growth > 0
        
        return (
          <Card key={metric.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {metric.title}
              </CardTitle>
              <Icon className={`h-4 w-4 ${metric.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(metric.value)}
              </div>
              {metric.growth !== 0 && (
                <p className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                  {isPositiveGrowth ? (
                    <ArrowUpIcon className="h-3 w-3 text-green-500" />
                  ) : (
                    <ArrowDownIcon className="h-3 w-3 text-red-500" />
                  )}
                  <span className={isPositiveGrowth ? 'text-green-600' : 'text-red-600'}>
                    {formatPercentage(Math.abs(metric.growth))}
                  </span>
                  <span>from last month</span>
                </p>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}