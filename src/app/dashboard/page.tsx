import { Suspense } from 'react'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { DashboardOverview } from '@/components/dashboard/overview'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { RecentTransactions } from '@/components/dashboard/recent-transactions'
import { MultiCurrencyFinancialSummary } from '@/components/dashboard/multi-currency-summary'
import { DashboardHeader } from '@/components/dashboard/dashboard-header'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  return (
    <div className="space-y-8">
      {/* Header */}
      <DashboardHeader userName={session?.user?.name} />

      {/* Quick Actions */}
      <QuickActions />

      {/* Financial Summary */}
      <Suspense fallback={<div className="animate-pulse h-32 bg-gray-200 rounded-lg" />}>
        <MultiCurrencyFinancialSummary />
      </Suspense>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Overview Charts */}
        <div className="xl:col-span-2">
          <Suspense fallback={<div className="animate-pulse h-96 bg-gray-200 rounded-lg" />}>
            <DashboardOverview />
          </Suspense>
        </div>

        {/* Recent Activity */}
        <div>
          <Suspense fallback={<div className="animate-pulse h-96 bg-gray-200 rounded-lg" />}>
            <RecentTransactions />
          </Suspense>
        </div>
      </div>
    </div>
  )
}