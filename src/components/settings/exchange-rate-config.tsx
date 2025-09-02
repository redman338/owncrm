'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/hooks/use-toast'
import { Save, RefreshCw, DollarSign } from 'lucide-react'
import { useLanguage } from '@/contexts/language-context'

export function ExchangeRateConfig() {
  const [exchangeRate, setExchangeRate] = useState<string>('4200')
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const { t } = useLanguage()

  // Cargar la tasa actual
  useEffect(() => {
    loadExchangeRate()
  }, [])

  const loadExchangeRate = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/settings/exchange-rate')
      if (response.ok) {
        const data = await response.json()
        setExchangeRate(data.rate.toString())
      }
    } catch (error) {
      console.error('Error loading exchange rate:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const saveExchangeRate = async () => {
    const rate = parseFloat(exchangeRate)
    
    if (isNaN(rate) || rate <= 0) {
      toast({
        title: 'Error',
        description: 'Por favor ingresa una tasa de cambio válida',
        variant: 'destructive'
      })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch('/api/settings/exchange-rate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rate })
      })

      if (response.ok) {
        toast({
          title: 'Éxito',
          description: 'Tasa de cambio actualizada correctamente'
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Error al guardar la tasa de cambio',
        variant: 'destructive'
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Configuración de Moneda
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="exchangeRate">
            Tasa de Cambio USD → COP
          </Label>
          <div className="flex gap-2">
            <Input
              id="exchangeRate"
              type="number"
              value={exchangeRate}
              onChange={(e) => setExchangeRate(e.target.value)}
              placeholder="4200"
              step="0.01"
              min="0"
              disabled={isLoading}
            />
            <Button
              onClick={loadExchangeRate}
              variant="outline"
              size="icon"
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          <p className="text-sm text-gray-500">
            1 USD = ${parseFloat(exchangeRate || '0').toLocaleString('es-CO')} COP
          </p>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">Información</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• La moneda base del sistema es el Peso Colombiano (COP)</li>
            <li>• Puedes registrar transacciones en COP o USD</li>
            <li>• Los reportes se mostrarán en ambas monedas</li>
            <li>• Actualiza esta tasa regularmente para mayor precisión</li>
          </ul>
        </div>

        <Button 
          onClick={saveExchangeRate} 
          disabled={isSaving || isLoading}
          className="w-full"
        >
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Guardando...' : 'Guardar Tasa de Cambio'}
        </Button>
      </CardContent>
    </Card>
  )
}