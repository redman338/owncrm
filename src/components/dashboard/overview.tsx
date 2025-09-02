'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useLanguage } from '@/contexts/language-context'

// Mock data - in a real app, this would come from an API
const monthlyData = [
  { month: 'Jan', income: 8500, expenses: 4200, profit: 4300 },
  { month: 'Feb', income: 9200, expenses: 4800, profit: 4400 },
  { month: 'Mar', income: 7800, expenses: 3900, profit: 3900 },
  { month: 'Apr', income: 10500, expenses: 5200, profit: 5300 },
  { month: 'May', income: 11200, expenses: 5800, profit: 5400 },
  { month: 'Jun', income: 9800, expenses: 4600, profit: 5200 },
]

const getIncomeSourceData = (t: (key: string) => string) => [
  { name: t('incomeSources.personalBusiness'), value: 45, amount: 18500, color: '#3B82F6' },
  { name: t('incomeSources.fixedEmployment'), value: 30, amount: 12300, color: '#10B981' },
  { name: t('incomeSources.airbnbProperty1'), value: 15, amount: 6200, color: '#F59E0B' },
  { name: t('incomeSources.airbnbProperty2'), value: 10, amount: 4100, color: '#EF4444' },
]

const getExpenseCategoryData = (t: (key: string) => string) => [
  { name: t('expenses.businessExpenses'), value: 35, amount: 7200, color: '#8B5CF6' },
  { name: t('expenses.personalExpenses'), value: 25, amount: 5100, color: '#EC4899' },
  { name: t('expenses.propertyExpenses'), value: 20, amount: 4100, color: '#F97316' },
  { name: t('expenses.creditPayments'), value: 20, amount: 4100, color: '#6B7280' },
]

export function DashboardOverview() {
  const [mounted, setMounted] = useState(false)
  const { t } = useLanguage()

  const incomeSourceData = getIncomeSourceData(t)
  const expenseCategoryData = getExpenseCategoryData(t)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="space-y-6">
      <Card>
        <CardContent className="h-80">
          <div className="animate-pulse h-full bg-gray-200 rounded"></div>
        </CardContent>
      </Card>
    </div>
  }

  return (
    <div className="space-y-6">
      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>{t('charts.monthlyTrends')}</CardTitle>
          <CardDescription>
            {t('charts.monthlyTrendsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    `$${value.toLocaleString()}`, 
                    typeof name === 'string' ? name.charAt(0).toUpperCase() + name.slice(1) : name
                  ]}
                />
                <Bar dataKey="income" fill="#10B981" name={t('charts.income')} />
                <Bar dataKey="expenses" fill="#EF4444" name={t('charts.expenses')} />
                <Bar dataKey="profit" fill="#3B82F6" name={t('charts.profit')} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Income Sources and Expense Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Sources */}
        <Card>
          <CardHeader>
            <CardTitle>{t('charts.incomeSources')}</CardTitle>
            <CardDescription>
              {t('charts.incomeSourcesDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={incomeSourceData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}%`}
                  >
                    {incomeSourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name, props) => [
                      `$${props.payload.amount.toLocaleString()}`, 
                      'Amount'
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {incomeSourceData.map((source) => (
                <div key={source.name} className="flex items-center gap-2 text-sm">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: source.color }}
                  />
                  <span className="truncate">{source.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Expense Categories */}
        <Card>
          <CardHeader>
            <CardTitle>{t('charts.expenseCategories')}</CardTitle>
            <CardDescription>
              {t('charts.expenseCategoriesDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseCategoryData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}%`}
                  >
                    {expenseCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name, props) => [
                      `$${props.payload.amount.toLocaleString()}`, 
                      'Amount'
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {expenseCategoryData.map((category) => (
                <div key={category.name} className="flex items-center gap-2 text-sm">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="truncate">{category.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}