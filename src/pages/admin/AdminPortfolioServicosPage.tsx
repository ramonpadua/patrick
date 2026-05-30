import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Link } from 'react-router-dom'
import { Edit, Plus, Search, Trash } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export default function AdminPortfolioServicosPage() {
  const { toast } = useToast()
  const [items, setItems] = useState<any[]>([])
  const [categorias, setCategorias] = useState<any[]>([])

  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterTipo, setFilterTipo] = useState('all')

  const fetchData = async () => {
    try {
      const [srvs, cats] = await Promise.all([
        pb.collection('servicos').getFullList({ expand: 'categoria_id', sort: '-created' }),
        pb.collection('categoria_servico').getFullList({ sort: 'ordem' }),
      ])
      setItems(srvs)
      setCategorias(cats)
    } catch (err) {
      toast({ title: 'Erro ao carregar dados', variant: 'destructive' })
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir este serviço? Esta ação não pode ser desfeita.')) return
    try {
      await pb.collection('servicos').delete(id)
      toast({ title: 'Serviço excluído com sucesso' })
      fetchData()
    } catch (err: any) {
      toast({ title: 'Erro ao excluir', description: err.message, variant: 'destructive' })
    }
  }

  const filteredItems = items.filter((i) => {
    if (search && !i.nome.toLowerCase().includes(search.toLowerCase())) return false
    if (filterCat !== 'all' && i.categoria_id !== filterCat) return false
    if (filterStatus !== 'all') {
      const isAtivo = filterStatus === 'ativo'
      if (i.ativo !== isAtivo) return false
    }
    if (filterTipo !== 'all' && i.tipo_precificacao !== filterTipo) return false
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Portfólio de Serviços</h1>
          <p className="text-muted-foreground">
            Gerencie os serviços oferecidos e suas precificações
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/portfolio-servicos/criar">
            <Plus className="w-4 h-4 mr-2" /> Novo Serviço
          </Link>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 border rounded-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={filterCat} onValueChange={setFilterCat}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as Categorias</SelectItem>
            {categorias.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.nome}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterTipo} onValueChange={setFilterTipo}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Precificação" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Tipos</SelectItem>
            <SelectItem value="valor_padrao">Valor Padrão</SelectItem>
            <SelectItem value="dinamica">Dinâmica</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="ativo">Ativo</SelectItem>
            <SelectItem value="inativo">Inativo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome do Serviço</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Precificação</TableHead>
              <TableHead>Valor Final</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  Nenhum serviço encontrado.
                </TableCell>
              </TableRow>
            ) : (
              filteredItems.map((i) => (
                <TableRow key={i.id}>
                  <TableCell className="font-medium">{i.nome}</TableCell>
                  <TableCell>{i.expand?.categoria_id?.nome || '-'}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {i.tipo_precificacao === 'valor_padrao' ? 'Padrão' : 'Dinâmica'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {i.valor_base?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    {i.tipo_precificacao === 'dinamica' && (
                      <span className="block text-xs text-muted-foreground mt-0.5">
                        Custo:{' '}
                        {i.custo_base?.toLocaleString('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        })}{' '}
                        + {i.margem_lucro}%
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {i.ativo !== false ? (
                      <Badge className="bg-emerald-500">Ativo</Badge>
                    ) : (
                      <Badge variant="secondary">Inativo</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" asChild>
                      <Link to={`/admin/portfolio-servicos/editar/${i.id}`}>
                        <Edit className="w-4 h-4 text-blue-600" />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(i.id)}>
                      <Trash className="w-4 h-4 text-red-600" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
