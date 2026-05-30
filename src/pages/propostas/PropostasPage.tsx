import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Eye, Trash2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import pb from '@/lib/pocketbase/client'
import { useRealtime } from '@/hooks/use-realtime'

export default function PropostasPage() {
  const [propostas, setPropostas] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const { toast } = useToast()

  const loadData = async () => {
    try {
      const records = await pb.collection('propostas').getFullList({
        sort: '-created',
        expand: 'cliente_id',
      })
      setPropostas(records)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadData()
  }, [])
  useRealtime('propostas', loadData)

  const filtered = propostas.filter(
    (p) =>
      p.numero_controle?.toLowerCase().includes(search.toLowerCase()) ||
      p.expand?.cliente_id?.nome?.toLowerCase().includes(search.toLowerCase()),
  )

  const handleDuplicate = async (p: any) => {
    try {
      const [sR, dR, fR, iR] = await Promise.all([
        pb.collection('proposta_servicos').getFullList({ filter: `proposta_id='${p.id}'` }),
        pb.collection('proposta_despesas').getFullList({ filter: `proposta_id='${p.id}'` }),
        pb.collection('proposta_fatores').getFullList({ filter: `proposta_id='${p.id}'` }),
        pb.collection('proposta_impostos_taxas').getFullList({ filter: `proposta_id='${p.id}'` }),
      ])

      const payload = {
        cliente_id: p.cliente_id,
        subcadastro_id: p.subcadastro_id,
        valor_total: p.valor_total_calculado,
        valor_total_calculado: p.valor_total_calculado,
        valor_total_ajustado: 0,
        condicoes_pagamento: p.condicoes_pagamento,
        condicoes_gerais_customizadas: p.condicoes_gerais_customizadas,
        validade_dias: p.validade_dias,
        prazo_execucao_dias: p.prazo_execucao_dias,
        observacoes_internas: p.observacoes_internas,
        observacoes_cliente: p.observacoes_cliente,
        margem_lucro_id: p.margem_lucro_id,
        status: 'rascunho',
        servicos: sR.map((s: any) => ({
          servico_id: s.servico_id,
          quantidade: s.quantidade,
          unidade_medida_id: s.unidade_medida_id,
          valor_unitario_base: s.valor_unitario_base,
          valor_total_item: s.valor_total_item,
          fatores_aplicados_json: s.fatores_aplicados_json,
        })),
        despesas: dR.map((d: any) => ({
          custo_operacional_id: d.custo_operacional_id,
          quantidade: d.quantidade,
          valor_unitario: d.valor_unitario,
          valor_total_despesa: d.valor_total_despesa,
        })),
        fatores: fR.map((f: any) => ({
          fator_id: f.fator_id,
          nivel_id: f.nivel_id,
          multiplicador: f.multiplicador,
        })),
        impostos: iR.map((i: any) => ({
          imposto_taxa_id: i.imposto_taxa_id,
          porcentagem: i.porcentagem,
          valor_calculado: i.valor_calculado,
        })),
      }
      await pb.send('/backend/v1/propostas/advanced', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      toast({ title: 'Proposta duplicada com sucesso' })
      loadData()
    } catch (err) {
      toast({ title: 'Erro ao duplicar', variant: 'destructive' })
    }
  }

  const handleDelete = async (id: string, status: string) => {
    if (status !== 'rascunho') {
      toast({ title: 'Apenas rascunhos podem ser excluídos', variant: 'destructive' })
      return
    }
    if (confirm('Deseja realmente excluir esta proposta?')) {
      try {
        await pb.collection('propostas').delete(id)
        toast({ title: 'Proposta excluída' })
      } catch (err) {
        toast({ title: 'Erro ao excluir', variant: 'destructive' })
      }
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'rascunho':
        return 'bg-slate-200 text-slate-800'
      case 'enviada':
        return 'bg-blue-100 text-blue-800'
      case 'aceita':
        return 'bg-green-100 text-green-800'
      case 'rejeitada':
        return 'bg-red-100 text-red-800'
      case 'expirada':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Propostas</h1>
        <Button asChild>
          <Link to="/propostas/nova">
            <Plus className="w-4 h-4 mr-2" /> Nova Proposta
          </Link>
        </Button>
      </div>

      <div className="flex items-center gap-2 max-w-sm">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por número ou cliente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="border rounded-lg bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Valor Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Data Criação</TableHead>
              <TableHead>Validade</TableHead>
              <TableHead className="w-[100px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.numero_controle || 'Pendente'}</TableCell>
                <TableCell>{p.expand?.cliente_id?.nome}</TableCell>
                <TableCell>
                  {p.valor_total?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </TableCell>
                <TableCell>
                  <Badge className={`hover:bg-opacity-80 border-none ${getStatusColor(p.status)}`}>
                    {p.status.toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>
                  {p.data_criacao ? new Date(p.data_criacao).toLocaleDateString('pt-BR') : '-'}
                </TableCell>
                <TableCell>
                  {p.data_validade ? new Date(p.data_validade).toLocaleDateString('pt-BR') : '-'}
                </TableCell>
                <TableCell className="flex gap-2">
                  <Button variant="ghost" size="icon" asChild title="Visualizar">
                    <Link to={`/propostas/${p.id}`}>
                      <Eye className="w-4 h-4" />
                    </Link>
                  </Button>
                  {!['aceita', 'rejeitada', 'expirada'].includes(p.status) && (
                    <Button variant="ghost" size="icon" asChild title="Editar">
                      <Link to={`/propostas/${p.id}/editar`}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-edit"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </Link>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Duplicar"
                    onClick={() => handleDuplicate(p)}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-copy"
                    >
                      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                    </svg>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    title="Excluir"
                    onClick={() => handleDelete(p.id, p.status)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                  Nenhuma proposta encontrada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
