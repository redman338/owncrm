import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowUpIcon, ArrowDownIcon } from 'lucide-react'

async function getRecentTransactions(userId: string) {
  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
    },
    include: {
      category: true,
      incomeSource: true,
      client: true,
    },
    orderBy: {
      date: 'desc',
    },
    take: 10,
  })

  return transactions
}

export async function RecentTransactions() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.email) {
    return <div>Please sign in to view your recent transactions.</div>
  }

  // Buscar el usuario por email para obtener el ID
  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) {
    return <div>User not found.</div>
  }

  const transactions = await getRecentTransactions(user.id)

  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Your latest financial activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-500">No transactions yet</p>
            <p className="text-sm text-gray-400 mt-2">
              <Link href="/transactions/new" className="text-blue-600 hover:underline">
                Add your first transaction
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Your latest financial activities</CardDescription>
          </div>
          <Link
            href="/transactions"
            className="text-sm text-blue-600 hover:underline"
          >
            View all
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-3 rounded-lg border"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${
                  transaction.type === 'INCOME' 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-red-100 text-red-600'
                }`}>
                  {transaction.type === 'INCOME' ? (
                    <ArrowUpIcon className="h-4 w-4" />
                  ) : (
                    <ArrowDownIcon className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {transaction.description}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-gray-500">
                      {formatDate(transaction.date)}
                    </p>
                    {transaction.category && (
                      <Badge variant="secondary" className="text-xs">
                        {transaction.category.name}
                      </Badge>
                    )}
                    {transaction.incomeSource && (
                      <Badge variant="outline" className="text-xs">
                        {transaction.incomeSource.name}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-semibold ${
                  transaction.type === 'INCOME' 
                    ? 'text-green-600' 
                    : 'text-red-600'
                }`}>
                  {transaction.type === 'INCOME' ? '+' : '-'}
                  {formatCurrency(Number(transaction.amount))}
                </p>
                {transaction.client && (
                  <p className="text-xs text-gray-500">
                    {transaction.client.name}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}