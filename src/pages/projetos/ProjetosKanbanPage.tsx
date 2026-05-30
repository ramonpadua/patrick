import { useEffect, useState, useMemo } from 'react'
import { Plus, Search, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useRealtime } from '@/hooks/use-realtime'
import { getProjetos, ProjetoCrm, updateProjetoStatus } from '@/services/projetos_crm'
import { useToast } from '@/hooks/use-toast'
import { KanbanCard } from '@/components/projetos/KanbanCard'
import { ProjetoFormDialog } from '@/components/projetos/ProjetoFormDialog'
import pb from '@/lib/pocketbase/client'
import { cn } from '@/lib/utils'

const COLUMNS = [
  {
    id: 'backlog',
    title: 'Backlog',
    headerClass: 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200',
  },
  {
    id: 'planejamento',
    title: 'Planejamento',
    headerClass: 'bg-sky-200 dark:bg-sky-900 text-sky-800 dark:text-sky-200',
  },
  {
    id: 'em_andamento',
    title: 'Em Andamento',
    headerClass: 'bg-yellow-200 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
  },
  {
    id: 'aguardando_cliente',
    title: 'Aguardando Cliente',
    headerClass: 'bg-orange-200 dark:bg-orange-900 text-orange-800 dark:text-orange-200',
  },
  {
    id: 'concluido',
    title: 'Concluído',
    headerClass: 'bg-green-200 dark:bg-green-900 text-green-800 dark:text-green-200',
  },
] as const

export default function ProjetosKanbanPage() {
  const [projetos, setProjetos] = useState<ProjetoCrm[]>([])
  const [search, setSearch] = useState('')
  const [osFilter, setOsFilter] = useState('all')
  const [ordens, setOrdens] = useState<any[]>([])
  const [selectedProjeto, setSelectedProjeto] = useState<ProjetoCrm | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const { toast } = useToast()

  const loadData = async () => {
    try {
      const data = await getProjetos()
      setProjetos(data)
      const osList = await pb.collection('ordens_servico').getFullList({ expand: 'cliente_id' })
      setOrdens(osList)
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useRealtime('projetos_crm', () => {
    loadData()
  })

  const filteredProjetos = useMemo(() => {
    return projetos.filter((p) => {
      const matchSearch = p.titulo.toLowerCase().includes(search.toLowerCase())
      const matchOs = osFilter === 'all' || p.ordem_servico_id === osFilter
      return matchSearch && matchOs
    })
  }, [projetos, search, osFilter])

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('taskId', id)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, status: string) => {
    e.preventDefault()
    const id = e.dataTransfer.getData('taskId')
    if (!id) return

    const task = projetos.find((p) => p.id === id)
    if (!task || task.status === status) return

    setProjetos((prev) => prev.map((p) => (p.id === id ? { ...p, status: status as any } : p)))

    try {
      await updateProjetoStatus(id, status)
      toast({ title: 'Tarefa movida com sucesso!' })
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível mover a tarefa.',
        variant: 'destructive',
      })
      loadData()
    }
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col p-6 overflow-hidden bg-muted/20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Kanban de Projetos</h1>
          <p className="text-muted-foreground">
            Gerencie tarefas e documentos vinculados às Ordens de Serviço.
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedProjeto(null)
            setIsFormOpen(true)
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Criar Tarefa
        </Button>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar tarefas..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 max-w-xs">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select value={osFilter} onValueChange={setOsFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por OS" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as Ordens</SelectItem>
              {ordens.map((os) => (
                <SelectItem key={os.id} value={os.id}>
                  {os.numero_controle} - {os.expand?.cliente_id?.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="flex h-full gap-4 min-w-max pb-4">
          {COLUMNS.map((col) => {
            const tasks = filteredProjetos.filter((p) => p.status === col.id)
            return (
              <div
                key={col.id}
                className="w-[300px] flex flex-col bg-muted/40 rounded-xl border shadow-sm"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                <div
                  className={cn(
                    'p-4 flex items-center justify-between border-b rounded-t-xl',
                    col.headerClass,
                  )}
                >
                  <h3 className="font-semibold text-sm">{col.title}</h3>
                  <span className="bg-background/50 text-foreground text-xs font-medium px-2 py-1 rounded-full border border-background/20 shadow-sm">
                    {tasks.length}
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {tasks.map((task) => (
                    <KanbanCard
                      key={task.id}
                      projeto={task}
                      onClick={() => {
                        setSelectedProjeto(task)
                        setIsFormOpen(true)
                      }}
                      onDragStart={handleDragStart}
                    />
                  ))}
                  {tasks.length === 0 && (
                    <div className="h-24 border-2 border-dashed rounded-lg flex items-center justify-center text-muted-foreground text-sm opacity-50">
                      Solte as tarefas aqui
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <ProjetoFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        projeto={selectedProjeto}
        onSuccess={loadData}
      />
    </div>
  )
}
