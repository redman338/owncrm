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
import { Plus, Edit, Trash, Home, Users, Bath, Bed, DollarSign } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Property {
  id: string
  name: string
  address: string
  type: 'APARTMENT' | 'HOUSE' | 'ROOM' | 'STUDIO' | 'OTHER'
  bedrooms?: number
  bathrooms?: number
  maxGuests?: number
  pricePerNight?: number
  isActive: boolean
  description?: string
  amenities: string[]
  createdAt: string
  _count?: {
    reservations: number
    transactions: number
  }
}

const propertyTypes = [
  { value: 'APARTMENT', label: 'Apartamento' },
  { value: 'HOUSE', label: 'Casa' },
  { value: 'ROOM', label: 'Habitación' },
  { value: 'STUDIO', label: 'Estudio' },
  { value: 'OTHER', label: 'Otro' }
]

const commonAmenities = [
  'WiFi', 'TV', 'Aire Acondicionado', 'Cocina', 'Lavadora', 'Secadora',
  'Piscina', 'Gimnasio', 'Parqueadero', 'Balcón', 'Terraza', 'BBQ',
  'Mascotas Permitidas', 'Fumadores Permitidos'
]

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    type: 'APARTMENT' as const,
    bedrooms: '',
    bathrooms: '',
    maxGuests: '',
    pricePerNight: '',
    description: '',
    amenities: [] as string[]
  })

  useEffect(() => {
    loadProperties()
  }, [])

  const loadProperties = async () => {
    try {
      const response = await fetch('/api/properties')
      if (response.ok) {
        const data = await response.json()
        setProperties(data)
      }
    } catch (error) {
      console.error('Error loading properties:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.address) {
      alert('El nombre y la dirección son requeridos')
      return
    }

    try {
      const url = editingProperty 
        ? `/api/properties/${editingProperty.id}`
        : '/api/properties'
      
      const method = editingProperty ? 'PUT' : 'POST'

      const payload = {
        ...formData,
        bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : null,
        bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : null,
        maxGuests: formData.maxGuests ? parseInt(formData.maxGuests) : null,
        pricePerNight: formData.pricePerNight ? parseFloat(formData.pricePerNight) : null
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
          editingProperty 
            ? 'Propiedad actualizada exitosamente'
            : 'Propiedad creada exitosamente'
        )
        setIsDialogOpen(false)
        resetForm()
        loadProperties()
      } else {
        throw new Error('Error al guardar')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al guardar la propiedad')
    }
  }

  const handleEdit = (property: Property) => {
    setEditingProperty(property)
    setFormData({
      name: property.name,
      address: property.address,
      type: property.type,
      bedrooms: property.bedrooms?.toString() || '',
      bathrooms: property.bathrooms?.toString() || '',
      maxGuests: property.maxGuests?.toString() || '',
      pricePerNight: property.pricePerNight?.toString() || '',
      description: property.description || '',
      amenities: property.amenities || []
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Está seguro que desea eliminar esta propiedad?')) {
      return
    }

    try {
      const response = await fetch(`/api/properties/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        alert('Propiedad eliminada exitosamente')
        loadProperties()
      } else {
        throw new Error('Error al eliminar')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al eliminar la propiedad')
    }
  }

  const togglePropertyStatus = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/properties/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !isActive }),
      })

      if (response.ok) {
        alert(
          isActive 
            ? 'Propiedad desactivada exitosamente'
            : 'Propiedad activada exitosamente'
        )
        loadProperties()
      } else {
        throw new Error('Error al cambiar estado')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al cambiar el estado de la propiedad')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      type: 'APARTMENT',
      bedrooms: '',
      bathrooms: '',
      maxGuests: '',
      pricePerNight: '',
      description: '',
      amenities: []
    })
    setEditingProperty(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const handleAmenityToggle = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const activeProperties = properties.filter(property => property.isActive).length
  const totalReservations = properties.reduce((sum, property) => sum + (property._count?.reservations || 0), 0)
  const totalTransactions = properties.reduce((sum, property) => sum + (property._count?.transactions || 0), 0)
  const averagePrice = properties.length > 0 
    ? properties.reduce((sum, property) => sum + (property.pricePerNight || 0), 0) / properties.length
    : 0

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
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Propiedades</h1>
          <p className="text-gray-600 mt-2">
            Administra tu portafolio de propiedades inmobiliarias
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Propiedad
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProperty ? 'Editar Propiedad' : 'Nueva Propiedad'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre *
                  </label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Apartamento Centro Histórico"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Propiedad *
                  </label>
                  <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar tipo..." />
                    </SelectTrigger>
                    <SelectContent>
                      {propertyTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dirección *
                  </label>
                  <Input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Calle 123 #45-67, Bogotá"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Habitaciones
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.bedrooms}
                    onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                    placeholder="2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Baños
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.bathrooms}
                    onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                    placeholder="1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Huéspedes Máx.
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.maxGuests}
                    onChange={(e) => setFormData({ ...formData, maxGuests: e.target.value })}
                    placeholder="4"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Precio por Noche (COP)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.pricePerNight}
                    onChange={(e) => setFormData({ ...formData, pricePerNight: e.target.value })}
                    placeholder="150000"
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
                  placeholder="Describe la propiedad, ubicación, características especiales..."
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amenidades
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {commonAmenities.map((amenity) => (
                    <div key={amenity} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={amenity}
                        checked={formData.amenities.includes(amenity)}
                        onChange={() => handleAmenityToggle(amenity)}
                        className="rounded border-gray-300"
                      />
                      <label htmlFor={amenity} className="text-sm text-gray-700">
                        {amenity}
                      </label>
                    </div>
                  ))}
                </div>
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
                  {editingProperty ? 'Actualizar' : 'Crear'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Propiedades</CardTitle>
            <Home className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {properties.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Registradas en el sistema
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Propiedades Activas</CardTitle>
            <Home className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeProperties}
            </div>
            <p className="text-xs text-muted-foreground">
              Disponibles para alquiler
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reservas Totales</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {totalReservations}
            </div>
            <p className="text-xs text-muted-foreground">
              Reservas realizadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Precio Promedio</CardTitle>
            <DollarSign className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              $ {Math.round(averagePrice).toLocaleString('es-CO')}
            </div>
            <p className="text-xs text-muted-foreground">
              Por noche (COP)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Properties Grid */}
      {properties.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay propiedades registradas
            </h3>
            <p className="text-gray-500 mb-4">
              Comienza agregando tu primera propiedad
            </p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Registrar Primera Propiedad
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <Card key={property.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{property.name}</CardTitle>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(property)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(property.id)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={property.isActive ? "default" : "secondary"} className="w-fit">
                    {propertyTypes.find(t => t.value === property.type)?.label}
                  </Badge>
                  <Badge 
                    variant={property.isActive ? "default" : "secondary"} 
                    className="w-fit"
                  >
                    {property.isActive ? "Activa" : "Inactiva"}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => togglePropertyStatus(property.id, property.isActive)}
                    className="text-xs"
                  >
                    {property.isActive ? "Desactivar" : "Activar"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Dirección</p>
                    <p className="text-sm text-gray-700">{property.address}</p>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    {property.bedrooms && (
                      <div className="flex items-center gap-1">
                        <Bed className="h-4 w-4 text-gray-500" />
                        <span>{property.bedrooms}</span>
                      </div>
                    )}
                    {property.bathrooms && (
                      <div className="flex items-center gap-1">
                        <Bath className="h-4 w-4 text-gray-500" />
                        <span>{property.bathrooms}</span>
                      </div>
                    )}
                    {property.maxGuests && (
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-gray-500" />
                        <span>{property.maxGuests}</span>
                      </div>
                    )}
                  </div>

                  {property.pricePerNight && (
                    <div>
                      <p className="text-sm font-medium text-gray-500">Precio por Noche</p>
                      <CurrencyDisplay
                        amount={property.pricePerNight}
                        currency="COP"
                        size="sm"
                        className="text-lg font-bold text-green-600"
                      />
                    </div>
                  )}

                  {property.amenities.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-500">Amenidades</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {property.amenities.slice(0, 3).map((amenity) => (
                          <Badge key={amenity} variant="outline" className="text-xs">
                            {amenity}
                          </Badge>
                        ))}
                        {property.amenities.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{property.amenities.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 text-sm border-t pt-3">
                    <div>
                      <p className="text-gray-500">Reservas</p>
                      <p className="font-medium">{property._count?.reservations || 0}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Transacciones</p>
                      <p className="font-medium">{property._count?.transactions || 0}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-500">Registrada</p>
                    <p className="text-sm">
                      {formatDate(property.createdAt)}
                    </p>
                  </div>

                  {property.description && (
                    <div>
                      <p className="text-sm font-medium text-gray-500">Descripción</p>
                      <p className="text-sm text-gray-700 line-clamp-2">{property.description}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}