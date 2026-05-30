import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { getDashboardConfig, saveDashboardLayout } from '@/services/dashboard'
import { toast } from 'sonner'
import { LayoutGrid, Plus, Save, X } from 'lucide-react'
import { DashboardFilters } from './components/DashboardFilters'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { WidgetCard } from './components/WidgetCard'
import { ClientesWidget } from './widgets/ClientesWidget'
import { FinanceiroWidget } from './widgets/FinanceiroWidget'
import { ProjetosAtivosWidget } from './widgets/ProjetosAtivosWidget'
import { ProjetosConcluidosWidget } from './widgets/ProjetosConcluidosWidget'
import { PrazosWidget } from './widgets/PrazosWidget'
import { AgendaWidget } from './widgets/AgendaWidget'
import { TarefasWidget } from './widgets/TarefasWidget'
import { PerformanceWidget } from './widgets/PerformanceWidget'

const WIDGET_COMPONENTS: Record<string, any> = {
  clientes: ClientesWidget,
  financeiro: FinanceiroWidget,
  projetos_ativos: ProjetosAtivosWidget,
  projetos_concluidos: ProjetosConcluidosWidget,
  prazos: PrazosWidget,
  agenda: AgendaWidget,
  tarefas: TarefasWidget,
  performance: PerformanceWidget,
}

const AVAILABLE_WIDGETS = [
  { type: 'clientes', label: 'Gestão de Clientes', span: 1 },
  { type: 'financeiro', label: 'Resumo Financeiro', span: 1 },
  { type: 'projetos_ativos', label: 'Projetos Ativos', span: 1 },
  { type: 'projetos_concluidos', label: 'Projetos Concluídos', span: 1 },
  { type: 'prazos', label: 'Prazos de Realização', span: 1 },
  { type: 'agenda', label: 'Agenda', span: 1 },
  { type: 'tarefas', label: 'Minhas Tarefas', span: 1 },
  { type: 'performance', label: 'Funil de Conversão', span: 2 },
]

export default function DashboardPage() {
  const [widgets, setWidgets] = useState<any[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [filters, setFilters] = useState({})
  const [loading, setLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  useEffect(() => {
    getDashboardConfig()
      .then((data) => {
        if (data.widgets && data.widgets.length > 0) {
          setWidgets(data.widgets)
        }
        if (data.filtros_personalizados) {
          setFilters(data.filtros_personalizados)
        }
      })
      .catch(() => toast.error('Erro ao carregar configurações do dashboard'))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    try {
      await saveDashboardLayout({ widgets, filtros: filters, layout: 'grid' })
      toast.success('Layout salvo com sucesso!')
      setIsEditing(false)
    } catch {
      toast.error('Erro ao salvar layout')
    }
  }

  const handleDragStart = (e: any, index: number) => {
    e.dataTransfer.setData('index', index.toString())
  }

  const handleDrop = (e: any, targetIndex: number) => {
    const sourceIndex = parseInt(e.dataTransfer.getData('index'))
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return
    const newWidgets = [...widgets]
    const [removed] = newWidgets.splice(sourceIndex, 1)
    newWidgets.splice(targetIndex, 0, removed)
    setWidgets(newWidgets)
  }

  const toggleVisibility = (index: number) => {
    const newWidgets = [...widgets]
    newWidgets[index].visible = !newWidgets[index].visible
    setWidgets(newWidgets)
  }

  const handleRemoveWidget = (index: number) => {
    const newWidgets = [...widgets]
    newWidgets.splice(index, 1)
    setWidgets(newWidgets)
  }

  const handleAddWidget = (widgetType: string) => {
    const widgetConfig = AVAILABLE_WIDGETS.find((w) => w.type === widgetType)
    if (!widgetConfig) return

    const newWidget = {
      id: `${widgetType}-${Date.now()}`,
      type: widgetType,
      span: widgetConfig.span,
      visible: true,
    }

    setWidgets([...widgets, newWidget])
    setIsAddModalOpen(false)
  }

  if (loading)
    return <div className="p-8 text-center text-muted-foreground">Carregando dashboard...</div>

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Acompanhe seus indicadores em tempo real.</p>
        </div>
        <div className="flex gap-2">
          {!isEditing && <DashboardFilters filters={filters} onApply={setFilters} />}
          {isEditing ? (
            <>
              <Button variant="outline" onClick={() => setIsAddModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" /> Adicionar Widget
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                <X className="h-4 w-4 mr-2" /> Cancelar
              </Button>
              <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
                <Save className="h-4 w-4 mr-2" /> Salvar Layout
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              <LayoutGrid className="h-4 w-4 mr-2" /> Editar Layout
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-max">
        {widgets.map((widget, index) => {
          const Component = WIDGET_COMPONENTS[widget.type]
          if (!Component) return null
          return (
            <WidgetCard
              key={widget.id}
              widget={widget}
              index={index}
              isEditing={isEditing}
              onDragStart={handleDragStart}
              onDrop={handleDrop}
              onToggleVisibility={toggleVisibility}
              onRemove={handleRemoveWidget}
            >
              <Component filters={filters} />
            </WidgetCard>
          )
        })}
      </div>

      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Widget</DialogTitle>
            <DialogDescription>
              Selecione um widget para adicionar ao seu dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            {AVAILABLE_WIDGETS.map((widget) => {
              const count = widgets.filter((w) => w.type === widget.type).length
              return (
                <Button
                  key={widget.type}
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center justify-center gap-2"
                  onClick={() => handleAddWidget(widget.type)}
                >
                  <span className="font-medium">{widget.label}</span>
                  {count > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {count} adicionado{count > 1 ? 's' : ''}
                    </span>
                  )}
                </Button>
              )
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
