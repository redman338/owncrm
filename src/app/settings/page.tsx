'use client'

import { ExchangeRateConfig } from '@/components/settings/exchange-rate-config'
import { useLanguage } from '@/contexts/language-context'

export default function SettingsPage() {
  const { t } = useLanguage()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{t('nav.settings')}</h1>
        <p className="text-gray-600 mt-2">
          Configura las opciones de tu aplicación OwnCRM
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExchangeRateConfig />
        
        {/* Placeholder for future settings */}
        <div className="space-y-6">
          {/* More settings components can be added here */}
        </div>
      </div>
    </div>
  )
}