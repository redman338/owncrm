'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog'
import { CurrencyDisplay } from '@/components/ui/currency-display'
import { Plus, Edit, Trash, CreditCard, TrendingDown } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface BankCredit {
  id: string
  bankName: string
  creditType: string
  initialAmount: number
  currentBalance: number
  currency: string
  interestRate: number
  termMonths: number
  monthlyPayment: number
  startDate: string
  endDate: string
  isActive: boolean
  description?: string
  createdAt: string
}

const creditTypes = [
  'Tarjeta de Crédito',
  'Crédito Hipotecario',
  'Crédito Personal',
  'Crédito Vehicular',
  'Línea de Crédito',
  'Crédito Comercial',
  'Otros'
]

export default function CreditsPage() {
  const [credits, setCredits] = useState<BankCredit[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCredit, setEditingCredit] = useState<BankCredit | null>(null)
  const [formData, setFormData] = useState({
    bankName: '',
    creditType: '',
    initialAmount: '',
    currentBalance: '',
    currency: 'COP',
    interestRate: '',
    termMonths: '',
    monthlyPayment: '',
    startDate: '',
    endDate: '',
    description: ''
  })

  useEffect(() => {
    loadCredits()
  }, [])

  const loadCredits = async () => {
    try {
      const response = await fetch('/api/bank-credits')
      if (response.ok) {
        const data = await response.json()
        setCredits(data)
      }
    } catch (error) {
      console.error('Error loading credits:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const requiredFields = [
      'bankName', 'creditType', 'initialAmount', 'currentBalance', 
      'interestRate', 'termMonths', 'monthlyPayment', 'startDate'
    ]
    
    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData])
    
    if (missingFields.length > 0) {
      alert('Por favor complete todos los campos requeridos')
      return
    }

    try {
      const url = editingCredit 
        ? `/api/bank-credits/${editingCredit.id}`
        : '/api/bank-credits'
      
      const method = editingCredit ? 'PUT' : 'POST'

      const payload = {
        ...formData,
        initialAmount: parseFloat(formData.initialAmount),
        currentBalance: parseFloat(formData.currentBalance),
        interestRate: parseFloat(formData.interestRate),
        termMonths: parseInt(formData.termMonths),
        monthlyPayment: parseFloat(formData.monthlyPayment),
        startDate: new Date(formData.startDate).toISOString(),
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        alert(
          editingCredit 
            ? 'Crédito bancario actualizado exitosamente'
            : 'Crédito bancario creado exitosamente'
        )
        setIsDialogOpen(false)
        resetForm()
        loadCredits()
      } else {
        throw new Error('Error al guardar')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al guardar el crédito bancario')
    }
  }

  const handleEdit = (credit: BankCredit) => {
    setEditingCredit(credit)
    setFormData({
      bankName: credit.bankName,
      creditType: credit.creditType,
      initialAmount: credit.initialAmount.toString(),
      currentBalance: credit.currentBalance.toString(),
      currency: credit.currency,
      interestRate: credit.interestRate.toString(),
      termMonths: credit.termMonths.toString(),
      monthlyPayment: credit.monthlyPayment.toString(),
      startDate: new Date(credit.startDate).toISOString().split('T')[0],
      endDate: credit.endDate ? new Date(credit.endDate).toISOString().split('T')[0] : '',
      description: credit.description || ''
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Está seguro que desea eliminar este crédito bancario?')) {
      return
    }

    try {
      const response = await fetch(`/api/bank-credits/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        alert('Crédito bancario eliminado exitosamente')
        loadCredits()
      } else {
        throw new Error('Error al eliminar')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al eliminar el crédito bancario')
    }
  }

  const resetForm = () => {
    setFormData({
      bankName: '',
      creditType: '',
      initialAmount: '',
      currentBalance: '',
      currency: 'COP',
      interestRate: '',
      termMonths: '',
      monthlyPayment: '',
      startDate: '',
      endDate: '',
      description: ''
    })
    setEditingCredit(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const calculateProgress = (initial: number, current: number) => {
    return Math.max(0, ((initial - current) / initial) * 100)
  }

  const totalCurrentDebt = credits.reduce((sum, credit) => {
    return sum + (credit.currency === 'COP' ? credit.currentBalance : credit.currentBalance * 4150)
  }, 0)

  const totalMonthlyPayment = credits.reduce((sum, credit) => {
    return sum + (credit.currency === 'COP' ? credit.monthlyPayment : credit.monthlyPayment * 4150)
  }, 0)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse">
              <div className="h-40 bg-gray-200 rounded"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">Créditos Bancarios</h1>
          <p className="text-gray-600 mt-2">
            Gestiona tus créditos y préstamos bancarios
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Crédito
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingCredit ? 'Editar Crédito Bancario' : 'Nuevo Crédito Bancario'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Banco *
                  </label>
                  <Input
                    type="text"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    placeholder="Ej: Bancolombia, BBVA..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Crédito *
                  </label>
                  <Select value={formData.creditType} onValueChange={(value) => setFormData({ ...formData, creditType: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar tipo..." />
                    </SelectTrigger>
                    <SelectContent>
                      {creditTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Monto Inicial *
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.initialAmount}
                    onChange={(e) => setFormData({ ...formData, initialAmount: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Saldo Actual *
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.currentBalance}
                    onChange={(e) => setFormData({ ...formData, currentBalance: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Moneda *
                  </label>
                  <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COP">COP - Pesos Colombianos</SelectItem>
                      <SelectItem value="USD">USD - Dólares</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tasa de Interés Anual (%) *
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.interestRate}
                    onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                    placeholder="12.5"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Plazo (Meses) *
                  </label>
                  <Input
                    type="number"
                    value={formData.termMonths}
                    onChange={(e) => setFormData({ ...formData, termMonths: e.target.value })}
                    placeholder="36"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cuota Mensual *
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.monthlyPayment}
                    onChange={(e) => setFormData({ ...formData, monthlyPayment: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha de Inicio *
                  </label>
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha de Finalización
                  </label>
                  <Input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Notas adicionales sobre este crédito..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingCredit ? 'Actualizar' : 'Crear'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deuda</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              $ {totalCurrentDebt.toLocaleString('es-CO')} COP
            </div>
            <p className="text-xs text-muted-foreground">
              {credits.length} créditos activos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cuota Mensual Total</CardTitle>
            <CreditCard className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              $ {totalMonthlyPayment.toLocaleString('es-CO')} COP
            </div>
            <p className="text-xs text-muted-foreground">
              Pagos mensuales combinados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio Tasa</CardTitle>
            <TrendingDown className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {credits.length > 0 
                ? (credits.reduce((sum, credit) => sum + credit.interestRate, 0) / credits.length).toFixed(2)
                : '0.00'
              }%
            </div>
            <p className="text-xs text-muted-foreground">
              Tasa de interés promedio
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Credits Grid */}
      {credits.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay créditos bancarios
            </h3>
            <p className="text-gray-500 mb-4">
              Comienza registrando tu primer crédito o préstamo bancario
            </p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Registrar Primer Crédito
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {credits.map((credit) => {
            const progress = calculateProgress(credit.initialAmount, credit.currentBalance)
            return (
              <Card key={credit.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{credit.bankName}</CardTitle>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(credit)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(credit.id)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <Badge variant={credit.isActive ? "default" : "secondary"} className="w-fit">
                    {credit.creditType}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Saldo Actual</p>
                      <CurrencyDisplay
                        amount={credit.currentBalance}
                        currency={credit.currency as 'COP' | 'USD'}
                        size="sm"
                        className="text-lg font-bold text-red-600"
                      />
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-500">Progreso de Pago</p>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-600">{progress.toFixed(1)}% pagado</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-500">Cuota Mensual</p>
                        <p className="font-medium">
                          $ {credit.monthlyPayment.toLocaleString('es-CO')} {credit.currency}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Tasa</p>
                        <p className="font-medium">{credit.interestRate}%</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-500">Inicio</p>
                      <p className="text-sm">
                        {formatDate(credit.startDate)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}