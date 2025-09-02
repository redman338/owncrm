'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CurrencyDisplay, MultiCurrencyAmount } from '@/components/ui/currency-display'
import { formatCurrency } from '@/lib/utils'
import { Banknote, TrendingUp, TrendingDown } from 'lucide-react'

export function CurrencyDemo() {
  const [exchangeRate, setExchangeRate] = useState(4150)

  // Datos de ejemplo
  const sampleTransactions = [
    { description: 'Consultoría Desarrollo Web', amount: 2500000, currency: 'COP' as const, type: 'income' },
    { description: 'Freelance Project', amount: 1200, currency: 'USD' as const, type: 'income' },
    { description: 'Software License', amount: 99, currency: 'USD' as const, type: 'expense' },
    { description: 'Gastos de Oficina', amount: 450000, currency: 'COP' as const, type: 'expense' },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Banknote className="h-5 w-5" />
            Demo - Sistema Multi-Moneda
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Configuración de Tasa */}
            <div className="space-y-4">
              <h3 className="font-medium">Configuración Actual</h3>
              <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Moneda Base:</span>
                  <Badge variant="default">COP</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Moneda Secundaria:</span>
                  <Badge variant="secondary">USD</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Tasa de Cambio:</span>
                  <span className="font-mono">1 USD = ${exchangeRate.toLocaleString('es-CO')} COP</span>
                </div>
              </div>
            </div>

            {/* Resumen Financiero */}
            <div className="space-y-4">
              <h3 className="font-medium">Resumen Multi-Moneda</h3>
              <div className="bg-green-50 p-4 rounded-lg">
                <MultiCurrencyAmount 
                  amountCOP={3500000}
                  amountUSD={843}
                  exchangeRate={exchangeRate}
                />
              </div>
            </div>
          </div>

          {/* Transacciones de Ejemplo */}
          <div className="mt-6">
            <h3 className="font-medium mb-4">Transacciones de Ejemplo</h3>
            <div className="space-y-3">
              {sampleTransactions.map((transaction, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${
                      transaction.type === 'income' 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {transaction.type === 'income' ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-sm text-gray-500">
                        {transaction.currency === 'COP' ? 'Peso Colombiano' : 'Dólar Estadounidense'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <CurrencyDisplay 
                      amount={transaction.amount}
                      currency={transaction.currency}
                      exchangeRate={exchangeRate}
                      size="sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Capacidades */}
          <div className="mt-6 p-4 bg-amber-50 rounded-lg">
            <h4 className="font-medium text-amber-900 mb-2">🚀 Capacidades Implementadas</h4>
            <ul className="text-sm text-amber-700 space-y-1">
              <li>✅ Transacciones en COP y USD</li>
              <li>✅ Conversión automática con tasa parametrizable</li>
              <li>✅ Reportes financieros en ambas monedas</li>
              <li>✅ Formato apropiado para cada moneda (pesos sin decimales, dólares con 2 decimales)</li>
              <li>✅ Configuración de tasa de cambio desde la interfaz</li>
              <li>✅ Soporte para múltiples cuentas bancarias en diferentes monedas</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}