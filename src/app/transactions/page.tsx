'use client'

import { useState, useEffect } from 'react'
import { useLanguage } from '@/contexts/language-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CurrencyDisplay } from '@/components/ui/currency-display'
import Link from 'next/link'
import { Plus, ArrowUpIcon, ArrowDownIcon, Filter, Search } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Transaction {
  id: string
  type: 'INCOME' | 'EXPENSE'
  amount: number
  currency: string
  description: string
  date: string
  category?: { name: string }
  incomeSource?: { name: string }
  client?: { name: string }
}

export default function TransactionsPage() {
  const { t } = useLanguage()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL')

  useEffect(() => {
    loadTransactions()
  }, [])

  const loadTransactions = async () => {
    try {
      const response = await fetch('/api/transactions')
      if (response.ok) {
        const data = await response.json()
        setTransactions(data)
      }
    } catch (error) {
      console.error('Error loading transactions:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredTransactions = transactions.filter(transaction => {
    if (filter === 'ALL') return true
    return transaction.type === filter
  })

  const totalIncome = transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + (t.currency === 'COP' ? t.amount : t.amount * 4150), 0)

  const totalExpenses = transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + (t.currency === 'COP' ? t.amount : t.amount * 4150), 0)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse">
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('transactions.managementTitle')}</h1>
          <p className="text-gray-600 mt-2">
            {t('transactions.managementDesc')}
          </p>
        </div>
        <Link href="/transactions/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            {t('dashboard.addTransaction')}
          </Button>
        </Link>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Ingresos</CardTitle>
            <ArrowUpIcon className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              $ {totalIncome.toLocaleString('es-CO')} COP
            </div>
            <p className="text-xs text-muted-foreground">
              {transactions.filter(t => t.type === 'INCOME').length} transacciones
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Gastos</CardTitle>
            <ArrowDownIcon className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              $ {totalExpenses.toLocaleString('es-CO')} COP
            </div>
            <p className="text-xs text-muted-foreground">
              {transactions.filter(t => t.type === 'EXPENSE').length} transacciones
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance Neto</CardTitle>
            <ArrowUpIcon className={`h-4 w-4 ${totalIncome - totalExpenses >= 0 ? 'text-green-600' : 'text-red-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalIncome - totalExpenses >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              $ {(totalIncome - totalExpenses).toLocaleString('es-CO')} COP
            </div>
            <p className="text-xs text-muted-foreground">
              {transactions.length} transacciones totales
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Transacciones Recientes</CardTitle>
            <div className="flex gap-2">
              <Button
                variant={filter === 'ALL' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('ALL')}
              >
                Todas
              </Button>
              <Button
                variant={filter === 'INCOME' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('INCOME')}
              >
                Ingresos
              </Button>
              <Button
                variant={filter === 'EXPENSE' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('EXPENSE')}
              >
                Gastos
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No hay transacciones para mostrar</p>
              <Link href="/transactions/new" className="mt-4 inline-block">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Crear primera transacción
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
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
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm text-gray-500">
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
                    <CurrencyDisplay
                      amount={transaction.amount}
                      currency={transaction.currency as 'COP' | 'USD'}
                      size="sm"
                      showConverted={false}
                    />
                    {transaction.client && (
                      <p className="text-xs text-gray-500 mt-1">
                        {transaction.client.name}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}