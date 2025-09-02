'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/language-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/hooks/use-toast'
import { ArrowLeft, Save, DollarSign, Calendar, Tag } from 'lucide-react'
import Link from 'next/link'

interface Category {
  id: string
  name: string
}

interface IncomeSource {
  id: string
  name: string
}

export default function NewTransactionPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [incomeSources, setIncomeSources] = useState<IncomeSource[]>([])
  
  const [formData, setFormData] = useState({
    type: 'INCOME' as 'INCOME' | 'EXPENSE',
    amount: '',
    currency: 'COP' as 'COP' | 'USD',
    description: '',
    date: new Date().toISOString().split('T')[0],
    categoryId: '',
    incomeSourceId: ''
  })

  useEffect(() => {
    loadCategories()
    loadIncomeSources()
  }, [])

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
      }
    } catch (error) {
      console.error('Error loading categories:', error)
    }
  }

  const loadIncomeSources = async () => {
    try {
      const response = await fetch('/api/income-sources')
      if (response.ok) {
        const data = await response.json()
        setIncomeSources(data)
      }
    } catch (error) {
      console.error('Error loading income sources:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.amount || !formData.description) {
      toast({
        title: 'Error',
        description: 'Por favor completa todos los campos obligatorios',
        variant: 'destructive'
      })
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount)
        })
      })

      if (response.ok) {
        toast({
          title: 'Éxito',
          description: 'Transacción creada correctamente'
        })
        router.push('/transactions')
      } else {
        throw new Error('Failed to create transaction')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Error al crear la transacción',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/transactions">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nueva Transacción</h1>
          <p className="text-gray-600 mt-2">
            Registra un nuevo ingreso o gasto en tu sistema financiero
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Información de la Transacción
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Tipo de Transacción */}
            <div className="grid grid-cols-2 gap-4">
              <div
                className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                  formData.type === 'INCOME'
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setFormData(prev => ({ ...prev, type: 'INCOME' }))}
              >
                <div className="flex items-center justify-center flex-col space-y-2">
                  <div className="p-2 bg-green-100 rounded-full">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                  <span className="font-medium text-green-700">Ingreso</span>
                </div>
              </div>
              <div
                className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                  formData.type === 'EXPENSE'
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setFormData(prev => ({ ...prev, type: 'EXPENSE' }))}
              >
                <div className="flex items-center justify-center flex-col space-y-2">
                  <div className="p-2 bg-red-100 rounded-full">
                    <DollarSign className="h-6 w-6 text-red-600" />
                  </div>
                  <span className="font-medium text-red-700">Gasto</span>
                </div>
              </div>
            </div>

            {/* Monto y Moneda */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Monto *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Moneda</Label>
                <Select 
                  value={formData.currency} 
                  onValueChange={(value: 'COP' | 'USD') => 
                    setFormData(prev => ({ ...prev, currency: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="COP">🇨🇴 Pesos Colombianos (COP)</SelectItem>
                    <SelectItem value="USD">🇺🇸 Dólares Estadounidenses (USD)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Descripción */}
            <div className="space-y-2">
              <Label htmlFor="description">Descripción *</Label>
              <Textarea
                id="description"
                placeholder="Describe la transacción..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                required
              />
            </div>

            {/* Fecha */}
            <div className="space-y-2">
              <Label htmlFor="date">Fecha</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              />
            </div>

            {/* Categoría */}
            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <Select 
                value={formData.categoryId} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, categoryId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Fuente de Ingreso (solo para ingresos) */}
            {formData.type === 'INCOME' && (
              <div className="space-y-2">
                <Label htmlFor="incomeSource">Fuente de Ingreso</Label>
                <Select 
                  value={formData.incomeSourceId} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, incomeSourceId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una fuente de ingreso" />
                  </SelectTrigger>
                  <SelectContent>
                    {incomeSources.map(source => (
                      <SelectItem key={source.id} value={source.id}>
                        {source.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Botones */}
            <div className="flex gap-4 pt-4">
              <Link href="/transactions" className="flex-1">
                <Button type="button" variant="outline" className="w-full">
                  Cancelar
                </Button>
              </Link>
              <Button type="submit" className="flex-1" disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? 'Guardando...' : 'Guardar Transacción'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}