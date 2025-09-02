import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatCurrency, formatPercentage, calculateGrowthRate, getDateRange } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowUpIcon, ArrowDownIcon, DollarSign, TrendingUp, Wallet, CreditCard } from 'lucide-react'
import { MultiCurrencyAmount } from '@/components/ui/currency-display'

async function getMultiCurrencyFinancialSummary(userId: string) {
  const currentMonth = getDateRange('month')
  const previousMonth = {
    from: new Date(currentMonth.from.getFullYear(), currentMonth.from.getMonth() - 1, 1),
    to: new Date(currentMonth.from.getFullYear(), currentMonth.from.getMonth(), 0, 23, 59, 59)
  }

  // Get exchange rate
  const exchangeRateSetting = await prisma.appSetting.findUnique({
    where: { key: 'exchange_rate_usd_cop' }
  })
  const exchangeRate = exchangeRateSetting ? parseFloat(exchangeRateSetting.value) : 4200

  // Get current month transactions with currency
  const currentTransactions = await prisma.transaction.findMany({
    where: {
      userId,
      date: {
        gte: currentMonth.from,
        lte: currentMonth.to,
      },
    },
    select: {
      amount: true,
      currency: true,
      type: true
    }
  })

  // Get previous month transactions
  const previousTransactions = await prisma.transaction.findMany({
    where: {
      userId,
      date: {
        gte: previousMonth.from,
        lte: previousMonth.to,
      },
    },
    select: {
      amount: true,
      currency: true,
      type: true
    }
  })

  // Calculate totals in both currencies
  let currentIncomeCOP = 0
  let currentIncomeUSD = 0
  let currentExpensesCOP = 0
  let currentExpensesUSD = 0

  let previousIncomeCOP = 0
  let previousIncomeUSD = 0
  let previousExpensesCOP = 0
  let previousExpensesUSD = 0

  // Process current month
  for (const transaction of currentTransactions) {
    const amountCOP = transaction.currency === 'USD' ? transaction.amount * exchangeRate : transaction.amount
    const amountUSD = transaction.currency === 'COP' ? transaction.amount / exchangeRate : transaction.amount

    if (transaction.type === 'INCOME') {
      currentIncomeCOP += amountCOP
      currentIncomeUSD += amountUSD
    } else {
      currentExpensesCOP += amountCOP
      currentExpensesUSD += amountUSD
    }
  }

  // Process previous month
  for (const transaction of previousTransactions) {
    const amountCOP = transaction.currency === 'USD' ? transaction.amount * exchangeRate : transaction.amount
    const amountUSD = transaction.currency === 'COP' ? transaction.amount / exchangeRate : transaction.amount

    if (transaction.type === 'INCOME') {
      previousIncomeCOP += amountCOP
      previousIncomeUSD += amountUSD
    } else {
      previousExpensesCOP += amountCOP
      previousExpensesUSD += amountUSD
    }
  }

  // Get total debt from bank credits in multiple currencies
  const bankCredits = await prisma.bankCredit.findMany({
    where: {
      userId,
      isActive: true,
    },
    select: {
      currentBalance: true,
      currency: true
    }
  })

  let totalDebtCOP = 0
  let totalDebtUSD = 0

  for (const credit of bankCredits) {
    const balance = Number(credit.currentBalance)
    if (credit.currency === 'USD') {
      totalDebtUSD += balance
      totalDebtCOP += balance * exchangeRate
    } else {
      totalDebtCOP += balance
      totalDebtUSD += balance / exchangeRate
    }
  }

  const netProfitCOP = currentIncomeCOP - currentExpensesCOP
  const netProfitUSD = currentIncomeUSD - currentExpensesUSD
  const previousNetProfitCOP = previousIncomeCOP - previousExpensesCOP
  const previousNetProfitUSD = previousIncomeUSD - previousExpensesUSD

  return {
    incomeCOP: currentIncomeCOP,
    incomeUSD: currentIncomeUSD,
    expensesCOP: currentExpensesCOP,
    expensesUSD: currentExpensesUSD,
    netProfitCOP,
    netProfitUSD,
    debtCOP: totalDebtCOP,
    debtUSD: totalDebtUSD,
    exchangeRate,
    transactionCount: currentTransactions.length,
    incomeGrowthCOP: calculateGrowthRate(currentIncomeCOP, previousIncomeCOP),
    incomeGrowthUSD: calculateGrowthRate(currentIncomeUSD, previousIncomeUSD),
    expenseGrowthCOP: calculateGrowthRate(currentExpensesCOP, previousExpensesCOP),
    expenseGrowthUSD: calculateGrowthRate(currentExpensesUSD, previousExpensesUSD),
    profitGrowthCOP: calculateGrowthRate(netProfitCOP, previousNetProfitCOP),
    profitGrowthUSD: calculateGrowthRate(netProfitUSD, previousNetProfitUSD),
  }
}

export async function MultiCurrencyFinancialSummary() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.email) {
    return <div>Please sign in to view your financial summary.</div>
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) {
    return <div>User not found.</div>
  }

  const summary = await getMultiCurrencyFinancialSummary(user.id)

  const metrics = [
    {
      title: 'Total Income / Ingresos Totales',
      amountCOP: summary.incomeCOP,
      amountUSD: summary.incomeUSD,
      growth: summary.incomeGrowthCOP,
      icon: DollarSign,
      color: 'text-green-600',
    },
    {
      title: 'Total Expenses / Gastos Totales',
      amountCOP: summary.expensesCOP,
      amountUSD: summary.expensesUSD,
      growth: summary.expenseGrowthCOP,
      icon: Wallet,
      color: 'text-red-600',
    },
    {
      title: 'Net Profit / Ganancia Neta',
      amountCOP: summary.netProfitCOP,
      amountUSD: summary.netProfitUSD,
      growth: summary.profitGrowthCOP,
      icon: TrendingUp,
      color: summary.netProfitCOP >= 0 ? 'text-green-600' : 'text-red-600',
    },
    {
      title: 'Total Debt / Deuda Total',
      amountCOP: summary.debtCOP,
      amountUSD: summary.debtUSD,
      growth: 0,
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
              <MultiCurrencyAmount 
                amountCOP={metric.amountCOP}
                amountUSD={metric.amountUSD}
                exchangeRate={summary.exchangeRate}
              />
              {metric.growth !== 0 && (
                <p className="text-xs text-gray-600 flex items-center gap-1 mt-2 pt-2 border-t">
                  {isPositiveGrowth ? (
                    <ArrowUpIcon className="h-3 w-3 text-green-500" />
                  ) : (
                    <ArrowDownIcon className="h-3 w-3 text-red-500" />
                  )}
                  <span className={isPositiveGrowth ? 'text-green-600' : 'text-red-600'}>
                    {formatPercentage(Math.abs(metric.growth))}
                  </span>
                  <span>desde el mes anterior</span>
                </p>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}