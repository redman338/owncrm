'use client'

import { useState, useEffect } from 'react'
import { useLanguage } from '@/contexts/language-context'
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
import { Plus, Edit, Trash, DollarSign } from 'lucide-react'
// import { toast } from 'sonner'

interface IncomeSourceType {
  id: string
  name: string
  description?: string
}

interface IncomeSource {
  id: string
  name: string
  description?: string
  isActive: boolean
  type: IncomeSourceType
  createdAt: string
}

export default function IncomeSourcesPage() {
  const { t } = useLanguage()
  const [incomeSources, setIncomeSources] = useState<IncomeSource[]>([])
  const [incomeSourceTypes, setIncomeSourceTypes] = useState<IncomeSourceType[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSource, setEditingSource] = useState<IncomeSource | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    typeId: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [sourcesResponse, typesResponse] = await Promise.all([
        fetch('/api/income-sources'),
        fetch('/api/income-source-types')
      ])

      if (sourcesResponse.ok) {
        const sourcesData = await sourcesResponse.json()
        setIncomeSources(sourcesData)
      }

      if (typesResponse.ok) {
        const typesData = await typesResponse.json()
        setIncomeSourceTypes(typesData)
      }
    } catch (error) {
      console.error('Error loading data:', error)
      console.error('Error cargando datos')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.typeId) {
      alert('Por favor complete todos los campos requeridos')
      return
    }

    try {
      const url = editingSource 
        ? `/api/income-sources/${editingSource.id}`
        : '/api/income-sources'
      
      const method = editingSource ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        alert(
          editingSource 
            ? 'Fuente de ingreso actualizada exitosamente'
            : 'Fuente de ingreso creada exitosamente'
        )
        setIsDialogOpen(false)
        resetForm()
        loadData()
      } else {
        throw new Error('Error al guardar')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al guardar la fuente de ingreso')
    }
  }

  const handleEdit = (source: IncomeSource) => {
    setEditingSource(source)
    setFormData({
      name: source.name,
      description: source.description || '',
      typeId: source.type.id
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Está seguro que desea eliminar esta fuente de ingreso?')) {
      return
    }

    try {
      const response = await fetch(`/api/income-sources/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        alert('Fuente de ingreso eliminada exitosamente')
        loadData()
      } else {
        throw new Error('Error al eliminar')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al eliminar la fuente de ingreso')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      typeId: ''
    })
    setEditingSource(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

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
          <h1 className="text-3xl font-bold text-gray-900">Fuentes de Ingreso</h1>
          <p className="text-gray-600 mt-2">
            Gestiona las diferentes fuentes de ingreso de tu negocio
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Fuente
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingSource ? 'Editar Fuente de Ingreso' : 'Nueva Fuente de Ingreso'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre *
                </label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Freelancing, Negocio en línea..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Fuente *
                </label>
                <Select value={formData.typeId} onValueChange={(value) => setFormData({ ...formData, typeId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar tipo..." />
                  </SelectTrigger>
                  <SelectContent>
                    {incomeSourceTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe esta fuente de ingreso..."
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
                  {editingSource ? 'Actualizar' : 'Crear'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Income Sources Grid */}
      {incomeSources.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay fuentes de ingreso
            </h3>
            <p className="text-gray-500 mb-4">
              Comienza agregando tu primera fuente de ingreso
            </p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Crear Primera Fuente
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {incomeSources.map((source) => (
            <Card key={source.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{source.name}</CardTitle>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(source)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(source.id)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Badge variant={source.isActive ? "default" : "secondary"} className="w-fit">
                  {source.isActive ? "Activa" : "Inactiva"}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Tipo</p>
                    <p className="text-sm">{source.type.name}</p>
                  </div>
                  {source.description && (
                    <div>
                      <p className="text-sm font-medium text-gray-500">Descripción</p>
                      <p className="text-sm text-gray-700">{source.description}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-gray-500">Creada</p>
                    <p className="text-sm">
                      {new Date(source.createdAt).toLocaleDateString('es-CO')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}