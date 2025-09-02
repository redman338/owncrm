'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Save, Plus, Lightbulb } from 'lucide-react'

interface BusinessCanvas {
  id: string
  name: string
  keyPartners: string[]
  keyActivities: string[]
  keyResources: string[]
  valuePropositions: string[]
  customerRelationships: string[]
  channels: string[]
  customerSegments: string[]
  costStructure: string[]
  revenueStreams: string[]
  createdAt: string
  updatedAt: string
}

export default function CanvasPage() {
  const [canvas, setCanvas] = useState<BusinessCanvas | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [editingBlock, setEditingBlock] = useState<string | null>(null)
  const [tempValue, setTempValue] = useState('')

  useEffect(() => {
    loadCanvas()
  }, [])

  const loadCanvas = async () => {
    try {
      const response = await fetch('/api/canvas')
      if (response.ok) {
        const data = await response.json()
        if (data.length > 0) {
          setCanvas(data[0])
        } else {
          await createDefaultCanvas()
        }
      }
    } catch (error) {
      console.error('Error loading canvas:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const createDefaultCanvas = async () => {
    try {
      const response = await fetch('/api/canvas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'Mi Modelo de Negocio',
          keyPartners: [],
          keyActivities: [],
          keyResources: [],
          valuePropositions: [],
          customerRelationships: [],
          channels: [],
          customerSegments: [],
          costStructure: [],
          revenueStreams: []
        }),
      })

      if (response.ok) {
        const newCanvas = await response.json()
        setCanvas(newCanvas)
      }
    } catch (error) {
      console.error('Error creating default canvas:', error)
    }
  }

  const handleSave = async () => {
    if (!canvas) return

    setIsSaving(true)
    try {
      const response = await fetch(`/api/canvas/${canvas.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(canvas),
      })

      if (response.ok) {
        alert('Canvas guardado exitosamente')
      }
    } catch (error) {
      console.error('Error saving canvas:', error)
      alert('Error al guardar el canvas')
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddItem = (blockKey: string, value: string) => {
    if (!canvas || !value.trim()) return

    setCanvas({
      ...canvas,
      [blockKey]: [...(canvas[blockKey as keyof BusinessCanvas] as string[]), value.trim()]
    })
  }

  const handleRemoveItem = (blockKey: string, index: number) => {
    if (!canvas) return

    const items = [...(canvas[blockKey as keyof BusinessCanvas] as string[])]
    items.splice(index, 1)
    
    setCanvas({
      ...canvas,
      [blockKey]: items
    })
  }

  const handleSubmitEdit = (blockKey: string) => {
    if (tempValue.trim()) {
      handleAddItem(blockKey, tempValue.trim())
    }
    setEditingBlock(null)
    setTempValue('')
  }

  const renderCanvasBlock = (
    blockKey: string,
    title: string,
    description: string,
    placeholder: string,
    colorClass: string
  ) => {
    const items = canvas?.[blockKey as keyof BusinessCanvas] as string[] || []
    
    return (
      <Card className={colorClass}>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <p className="text-xs text-gray-600">{description}</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-center justify-between group">
              <Badge variant="secondary" className="text-xs max-w-full truncate">
                {item}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700"
                onClick={() => handleRemoveItem(blockKey, index)}
              >
                ×
              </Button>
            </div>
          ))}
          
          {editingBlock === blockKey ? (
            <div className="space-y-2">
              <Textarea
                value={tempValue}
                onChange={(e) => setTempValue(e.target.value)}
                placeholder={placeholder}
                rows={2}
                className="text-xs"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmitEdit(blockKey)
                  }
                }}
              />
              <div className="flex gap-1">
                <Button
                  size="sm"
                  onClick={() => handleSubmitEdit(blockKey)}
                  className="text-xs h-6"
                >
                  Agregar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingBlock(null)
                    setTempValue('')
                  }}
                  className="text-xs h-6"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditingBlock(blockKey)}
              className="w-full text-xs h-8 border-dashed border-2"
            >
              <Plus className="h-3 w-3 mr-1" />
              Agregar
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
            <div key={i} className="animate-pulse">
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!canvas) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Error al cargar el canvas
          </h3>
          <p className="text-gray-500">
            No se pudo cargar o crear el canvas de modelo de negocio
          </p>
          <Button onClick={loadCanvas} className="mt-4">
            Reintentar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Canvas de Modelo de Negocio</h1>
          <p className="text-gray-600 mt-2">
            Visualiza y planifica los elementos clave de tu modelo de negocio
          </p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          {isSaving ? 'Guardando...' : 'Guardar Canvas'}
        </Button>
      </div>

      {/* Business Model Canvas Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Key Partners */}
        {renderCanvasBlock(
          'keyPartners',
          'Socios Clave',
          '¿Quiénes son nuestros socios clave y proveedores?',
          'Ej: Proveedores, aliados estratégicos...',
          'bg-blue-50 border-blue-200'
        )}

        <div className="space-y-4">
          {/* Key Activities */}
          {renderCanvasBlock(
            'keyActivities',
            'Actividades Clave',
            '¿Qué actividades clave requiere nuestra propuesta de valor?',
            'Ej: Desarrollo, marketing, ventas...',
            'bg-green-50 border-green-200'
          )}

          {/* Key Resources */}
          {renderCanvasBlock(
            'keyResources',
            'Recursos Clave',
            '¿Qué recursos clave requiere nuestra propuesta de valor?',
            'Ej: Capital humano, tecnología...',
            'bg-purple-50 border-purple-200'
          )}
        </div>

        {/* Value Propositions - Center */}
        <Card className="bg-orange-50 border-orange-200 lg:row-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-medium">Propuestas de Valor</CardTitle>
            <p className="text-sm text-gray-600">¿Qué valor entregamos al cliente?</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {canvas.valuePropositions.map((item, index) => (
              <div key={index} className="flex items-center justify-between group">
                <Badge variant="secondary" className="text-sm max-w-full truncate p-2">
                  {item}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500"
                  onClick={() => handleRemoveItem('valuePropositions', index)}
                >
                  ×
                </Button>
              </div>
            ))}
            
            {editingBlock === 'valuePropositions' ? (
              <div className="space-y-2">
                <Textarea
                  value={tempValue}
                  onChange={(e) => setTempValue(e.target.value)}
                  placeholder="Ej: Solución innovadora, precio competitivo..."
                  rows={3}
                  className="text-sm"
                />
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    onClick={() => handleSubmitEdit('valuePropositions')}
                  >
                    Agregar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingBlock(null)
                      setTempValue('')
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingBlock('valuePropositions')}
                className="w-full text-sm h-12 border-dashed border-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                Agregar Propuesta de Valor
              </Button>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {/* Customer Relationships */}
          {renderCanvasBlock(
            'customerRelationships',
            'Relaciones con Clientes',
            '¿Qué tipo de relación establece cada segmento?',
            'Ej: Asistencia personal, comunidades...',
            'bg-pink-50 border-pink-200'
          )}

          {/* Channels */}
          {renderCanvasBlock(
            'channels',
            'Canales',
            '¿A través de qué canales llegamos a los clientes?',
            'Ej: Web, móvil, tienda física...',
            'bg-indigo-50 border-indigo-200'
          )}
        </div>

        {/* Customer Segments */}
        {renderCanvasBlock(
          'customerSegments',
          'Segmentos de Clientes',
          '¿Para quién creamos valor?',
          'Ej: Jóvenes profesionales, PYMES...',
          'bg-red-50 border-red-200'
        )}
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cost Structure */}
        <Card className="bg-gray-50 border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Estructura de Costos</CardTitle>
            <p className="text-sm text-gray-600">¿Cuáles son los costos más importantes?</p>
          </CardHeader>
          <CardContent className="space-y-2">
            {canvas.costStructure.map((item, index) => (
              <div key={index} className="flex items-center justify-between group">
                <Badge variant="secondary" className="text-sm max-w-full truncate">
                  {item}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500"
                  onClick={() => handleRemoveItem('costStructure', index)}
                >
                  ×
                </Button>
              </div>
            ))}
            
            {editingBlock === 'costStructure' ? (
              <div className="space-y-2">
                <Textarea
                  value={tempValue}
                  onChange={(e) => setTempValue(e.target.value)}
                  placeholder="Ej: Costos fijos, variables, economías de escala..."
                  rows={2}
                />
                <div className="flex gap-1">
                  <Button size="sm" onClick={() => handleSubmitEdit('costStructure')}>
                    Agregar
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setEditingBlock(null); setTempValue('') }}>
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingBlock('costStructure')}
                className="w-full h-10 border-dashed border-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                Agregar Costo
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Revenue Streams */}
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Fuentes de Ingresos</CardTitle>
            <p className="text-sm text-gray-600">¿Por qué valor pagan nuestros clientes?</p>
          </CardHeader>
          <CardContent className="space-y-2">
            {canvas.revenueStreams.map((item, index) => (
              <div key={index} className="flex items-center justify-between group">
                <Badge variant="secondary" className="text-sm max-w-full truncate">
                  {item}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500"
                  onClick={() => handleRemoveItem('revenueStreams', index)}
                >
                  ×
                </Button>
              </div>
            ))}
            
            {editingBlock === 'revenueStreams' ? (
              <div className="space-y-2">
                <Textarea
                  value={tempValue}
                  onChange={(e) => setTempValue(e.target.value)}
                  placeholder="Ej: Suscripciones, venta productos, servicios..."
                  rows={2}
                />
                <div className="flex gap-1">
                  <Button size="sm" onClick={() => handleSubmitEdit('revenueStreams')}>
                    Agregar
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setEditingBlock(null); setTempValue('') }}>
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingBlock('revenueStreams')}
                className="w-full h-10 border-dashed border-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                Agregar Fuente de Ingresos
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
