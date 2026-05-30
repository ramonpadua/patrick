import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Filter } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getOrdensServico, type OrdemServico } from '@/services/ordens_servico'
import { useRealtime } from '@/hooks/use-realtime'

export default function OrdensServicoPage() {
  const [items, setItems] = useState<OrdemServico[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('todos')

  const loadData = async () => {
    try {
      setLoading(true)
      let filter = ''
      const parts = []
      if (statusFilter !== 'todos') {
        parts.push(`status = '${statusFilter}'`)
      }
      if (searchTerm) {
        parts.push(`(numero_controle ~ '${searchTerm}' || cliente_id.nome ~ '${searchTerm}')`)
      }
      if (parts.length > 0) {
        filter = parts.join(' && ')
      }

      const res = await getOrdensServico(1, 50, filter)
      setItems(res.items || [])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [searchTerm, statusFilter])

  useRealtime('ordens_servico', () => {
    loadData()
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'planejamento':
        return <Badge variant="secondary">Planejamento</Badge>
      case 'em_execucao':
        return (
          <Badge variant="default" className="bg-blue-600 hover:bg-blue-700">
            Em Execução
          </Badge>
        )
      case 'concluida':
        return (
          <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-700">
            Concluída
          </Badge>
        )
      case 'cancelada':
        return <Badge variant="destructive">Cancelada</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ordens de Serviço</h1>
          <p className="text-muted-foreground">
            Gerencie as ordens de serviço e acompanhe o andamento.
          </p>
        </div>
        <Button asChild>
          <Link to="/ordens-servico/nova">
            <Plus className="w-4 h-4 mr-2" />
            Nova O.S.
          </Link>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por número da O.S. ou cliente..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                <SelectValue placeholder="Status" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="planejamento">Planejamento</SelectItem>
              <SelectItem value="em_execucao">Em Execução</SelectItem>
              <SelectItem value="concluida">Concluída</SelectItem>
              <SelectItem value="cancelada">Cancelada</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border rounded-md bg-card">
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Número
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Cliente
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Status
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Início Previsto
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Fim Previsto
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Responsáveis
                </th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-muted-foreground">
                    Carregando...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-muted-foreground">
                    Nenhuma ordem de serviço encontrada.
                  </td>
                </tr>
              ) : (
                items.map((os) => (
                  <tr key={os.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 align-middle font-medium">{os.numero_controle}</td>
                    <td className="p-4 align-middle">{os.expand?.cliente_id?.nome || '-'}</td>
                    <td className="p-4 align-middle">{getStatusBadge(os.status)}</td>
                    <td className="p-4 align-middle">
                      {os.data_inicio_previsto
                        ? format(new Date(os.data_inicio_previsto), 'dd/MM/yyyy', { locale: ptBR })
                        : '-'}
                    </td>
                    <td className="p-4 align-middle">
                      {os.data_fim_previsto
                        ? format(new Date(os.data_fim_previsto), 'dd/MM/yyyy', { locale: ptBR })
                        : '-'}
                    </td>
                    <td className="p-4 align-middle">
                      {os.expand?.responsaveis_ids?.map((u: any) => u.name || u.email).join(', ') ||
                        'Nenhum'}
                    </td>
                    <td className="p-4 align-middle text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link to={`/ordens-servico/${os.id}`}>Detalhes</Link>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
