'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/contexts/language-context'
import {
  DollarSign,
  Plus,
  TrendingUp,
  CreditCard,
  FileText,
} from 'lucide-react'

const getQuickActions = (t: (key: string) => string) => [
  {
    title: t('dashboard.addTransaction'),
    description: t('dashboard.addTransactionDesc'),
    href: '/transactions/new',
    icon: DollarSign,
    color: 'bg-green-500',
  },
  {
    title: t('dashboard.newIncomeSource'),
    description: t('dashboard.newIncomeSourceDesc'),
    href: '/sources/new',
    icon: TrendingUp,
    color: 'bg-blue-500',
  },
  {
    title: t('dashboard.addCredit'),
    description: t('dashboard.addCreditDesc'),
    href: '/credits/new',
    icon: CreditCard,
    color: 'bg-purple-500',
  },
  {
    title: t('dashboard.createCanvas'),
    description: t('dashboard.createCanvasDesc'),
    href: '/canvas/new',
    icon: FileText,
    color: 'bg-orange-500',
  },
]

export function QuickActions() {
  const { t } = useLanguage()
  const quickActions = getQuickActions(t)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          {t('dashboard.quickActions')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.href} href={action.href}>
                <Button
                  variant="outline"
                  className="w-full h-auto p-4 flex flex-col items-center gap-2 hover:bg-gray-50"
                >
                  <div className={`p-2 rounded-lg ${action.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-sm">{action.title}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {action.description}
                    </p>
                  </div>
                </Button>
              </Link>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}