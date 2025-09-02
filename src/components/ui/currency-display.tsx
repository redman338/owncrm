'use client'

import { useState, useEffect } from 'react'
import { formatCurrency } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { ArrowRightLeft } from 'lucide-react'

interface CurrencyDisplayProps {
  amount: number
  currency: 'COP' | 'USD'
  exchangeRate?: number
  showConverted?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function CurrencyDisplay({ 
  amount, 
  currency, 
  exchangeRate = 4200, 
  showConverted = true,
  size = 'md'
}: CurrencyDisplayProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <span className="animate-pulse bg-gray-200 h-4 w-20 rounded"></span>
  }

  const convertedAmount = currency === 'COP' 
    ? amount / exchangeRate 
    : amount * exchangeRate
  
  const convertedCurrency = currency === 'COP' ? 'USD' : 'COP'

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg font-semibold'
  }

  return (
    <div className={`flex flex-col gap-1 ${sizeClasses[size]}`}>
      {/* Cantidad principal */}
      <div className="flex items-center gap-2">
        <span className="font-medium">
          {formatCurrency(amount, currency)}
        </span>
        <Badge variant="outline" className="text-xs">
          {currency}
        </Badge>
      </div>
      
      {/* Cantidad convertida */}
      {showConverted && (
        <div className="flex items-center gap-2 text-gray-500 text-sm">
          <ArrowRightLeft className="h-3 w-3" />
          <span>
            {formatCurrency(convertedAmount, convertedCurrency)}
          </span>
          <Badge variant="secondary" className="text-xs">
            {convertedCurrency}
          </Badge>
        </div>
      )}
    </div>
  )
}

interface MultiCurrencyAmountProps {
  amountCOP: number
  amountUSD: number
  primaryCurrency?: 'COP' | 'USD'
  exchangeRate?: number
}

export function MultiCurrencyAmount({ 
  amountCOP, 
  amountUSD, 
  primaryCurrency = 'COP',
  exchangeRate = 4200
}: MultiCurrencyAmountProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-600">COP:</span>
        <span className="font-semibold">{formatCurrency(amountCOP, 'COP')}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-600">USD:</span>
        <span className="font-semibold">{formatCurrency(amountUSD, 'USD')}</span>
      </div>
      <div className="text-xs text-gray-500 text-center pt-1 border-t">
        Tasa: 1 USD = ${exchangeRate.toLocaleString('es-CO')} COP
      </div>
    </div>
  )
}