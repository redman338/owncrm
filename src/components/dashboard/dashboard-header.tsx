'use client'

import { useLanguage } from '@/contexts/language-context'

interface DashboardHeaderProps {
  userName?: string | null
}

export function DashboardHeader({ userName }: DashboardHeaderProps) {
  const { t } = useLanguage()

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900">
        {t('dashboard.welcomeBack')}, {userName || 'User'}!
      </h1>
      <p className="text-gray-600 mt-2">
        {t('dashboard.overviewSubtitle')}
      </p>
    </div>
  )
}