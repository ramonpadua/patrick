import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle,
  Send,
  XCircle,
  Copy,
  Printer,
  Edit,
  FileText,
  History,
  Calculator,
  DollarSign,
  Settings2,
  Receipt,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useToast } from '@/hooks/use-toast'
import pb from '@/lib/pocketbase/client'
import { useRealtime } from '@/hooks/use-realtime'

export default function PropostaDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [proposta, setProposta] = useState<any>(null)
  const [servicos, setServicos] = useState<any[]>([])
  const [despesas, setDespesas] = useState<any[]>([])
  const [fatores, setFatores] = useState<any[]>([])
  const [impostos, setImpostos] = useState<any[]>([])
  const [historico, setHistorico] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    if (!id) return
    try {
      const record = await pb.collection('propostas').getOne(id, {
        expand: 'cliente_id,subcadastro_id,created_by,margem_lucro_id',
      })
      setProposta(record)

      const [sR, dR, fR, iR, hR] = await Promise.all([
        pb
          .collection('proposta_servicos')
          .getFullList({ filter: `proposta_id='${id}'`, expand: 'servico_id' }),
        pb
          .collection('proposta_despesas')
          .getFullList({ filter: `proposta_id='${id}'`, expand: 'custo_operacional_id' }),
        pb
          .collection('proposta_fatores')
          .getFullList({ filter: `proposta_id='${id}'`, expand: 'fator_id,nivel_id' }),
        pb
          .collection('proposta_impostos_taxas')
          .getFullList({ filter: `proposta_id='${id}'`, expand: 'imposto_taxa_id' }),
        pb
          .collection('historico_proposta_precificacao')
          .getFullList({ filter: `proposta_id='${id}'`, expand: 'usuario_id', sort: '-created' }),
      ])

      setServicos(sR)
      setDespesas(dR)
      setFatores(fR)
      setImpostos(iR)
      setHistorico(hR)
    } catch (err) {
      toast({ title: 'Proposta não encontrada', variant: 'destructive' })
      navigate('/propostas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  useRealtime('propostas', (e) => {
    if (e.record.id === id) loadData()
  })

  const handleStatusChange = async (newStatus: string) => {
    try {
      await pb.collection('propostas').update(id!, { status: newStatus })
      toast({ title: `Status alterado para ${newStatus}` })
    } catch (err) {
      toast({ title: 'Erro ao alterar status', variant: 'destructive' })
    }
  }

  const handleDuplicate = async () => {
    if (!proposta) return
    try {
      const payload = {
        cliente_id: proposta.cliente_id,
        subcadastro_id: proposta.subcadastro_id,
        valor_total: proposta.valor_total_calculado,
        valor_total_calculado: proposta.valor_total_calculado,
        valor_total_ajustado: 0,
        condicoes_pagamento: proposta.condicoes_pagamento,
        validade_dias: proposta.validade_dias,
        prazo_execucao_dias: proposta.prazo_execucao_dias,
        observacoes_internas: proposta.observacoes_internas,
        observacoes_cliente: proposta.observacoes_cliente,
        margem_lucro_id: proposta.margem_lucro_id,
        status: 'rascunho',
        servicos: servicos.map((s) => ({
          servico_id: s.servico_id,
          quantidade: s.quantidade,
          valor_unitario_base: s.valor_unitario_base,
          valor_total_item: s.valor_total_item,
          fatores_aplicados_json: s.fatores_aplicados_json,
        })),
        despesas: despesas.map((d) => ({
          custo_operacional_id: d.custo_operacional_id,
          quantidade: d.quantidade,
          valor_unitario: d.valor_unitario,
          valor_total_despesa: d.valor_total_despesa,
        })),
        fatores: fatores.map((f) => ({
          fator_id: f.fator_id,
          nivel_id: f.nivel_id,
          multiplicador: f.multiplicador,
        })),
        impostos: impostos.map((i) => ({
          imposto_taxa_id: i.imposto_taxa_id,
          porcentagem: i.porcentagem,
          valor_calculado: i.valor_calculado,
        })),
      }
      const created = await pb.send('/backend/v1/propostas/advanced', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      toast({ title: 'Proposta duplicada com sucesso' })
      navigate(`/propostas/${created.id}`)
    } catch (err) {
      toast({ title: 'Erro ao duplicar', variant: 'destructive' })
    }
  }

  if (loading)
    return (
      <div className="p-8 flex justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  if (!proposta) return null

  const isRascunho = proposta.status === 'rascunho'
  const isEnviada = proposta.status === 'enviada'
  const isAjustada = proposta.valor_total_ajustado > 0

  const formatCurrency = (val: number) =>
    (val || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-20">
      {/* Header Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card p-4 border rounded-lg shadow-sm">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/propostas')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">
                Proposta {proposta.numero_controle || 'Pendente'}
              </h1>
              <Badge variant="outline" className="uppercase tracking-wider">
                {proposta.status}
              </Badge>
              {proposta.versao > 1 && <Badge variant="secondary">v{proposta.versao}</Badge>}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Criada em {new Date(proposta.created).toLocaleDateString('pt-BR')} •{' '}
              {proposta.expand?.cliente_id?.nome}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isRascunho && (
            <Button asChild variant="outline">
              <Link to={`/propostas/${proposta.id}/editar`}>
                <Edit className="w-4 h-4 mr-2" /> Editar
              </Link>
            </Button>
          )}
          <Button variant="outline" onClick={handleDuplicate}>
            <Copy className="w-4 h-4 mr-2" /> Duplicar
          </Button>
          <Button variant="outline" asChild>
            <Link to={`/propostas/${proposta.id}/imprimir`} target="_blank">
              <Printer className="w-4 h-4 mr-2" /> PDF
            </Link>
          </Button>

          {proposta.status === 'aceita' && (
            <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link to={`/contratos/novo?proposta_id=${proposta.id}`}>
                <FileText className="w-4 h-4 mr-2" /> Gerar Contrato
              </Link>
            </Button>
          )}

          {isRascunho && (
            <Button onClick={() => handleStatusChange('enviada')}>
              <Send className="w-4 h-4 mr-2" /> Enviar p/ Cliente
            </Button>
          )}
          {isEnviada && (
            <>
              <Button
                onClick={() => handleStatusChange('aceita')}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle className="w-4 h-4 mr-2" /> Aceitar
              </Button>
              <Button onClick={() => handleStatusChange('rejeitada')} variant="destructive">
                <XCircle className="w-4 h-4 mr-2" /> Rejeitar
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Tabs defaultValue="resumo" className="w-full">
            <TabsList className="w-full justify-start overflow-x-auto bg-card border">
              <TabsTrigger value="resumo">
                <Calculator className="w-4 h-4 mr-2" /> Resumo
              </TabsTrigger>
              <TabsTrigger value="servicos">
                <Settings2 className="w-4 h-4 mr-2" /> Serviços ({servicos.length})
              </TabsTrigger>
              <TabsTrigger value="despesas">
                <Receipt className="w-4 h-4 mr-2" /> Despesas ({despesas.length})
              </TabsTrigger>
              <TabsTrigger value="historico">
                <History className="w-4 h-4 mr-2" /> Histórico
              </TabsTrigger>
            </TabsList>

            <div className="mt-4">
              <TabsContent value="resumo" className="m-0">
                <Card>
                  <CardHeader>
                    <CardTitle>Resumo Financeiro</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Custo Direto (Serviços)</span>
                          <span className="font-medium">
                            {formatCurrency(
                              servicos.reduce((acc, s) => acc + s.valor_total_item, 0),
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Custo Indireto (Despesas)</span>
                          <span className="font-medium">
                            {formatCurrency(
                              despesas.reduce((acc, d) => acc + d.valor_total_despesa, 0),
                            )}
                          </span>
                        </div>
                        <Separator />
                        <div className="flex justify-between text-sm font-semibold">
                          <span>Subtotal Base</span>
                          <span>
                            {formatCurrency(
                              servicos.reduce((acc, s) => acc + s.valor_total_item, 0) +
                                despesas.reduce((acc, d) => acc + d.valor_total_despesa, 0),
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm text-blue-600 dark:text-blue-400">
                          <span>Multiplicadores Aplicados</span>
                          <span>
                            x {fatores.reduce((acc, f) => acc * f.multiplicador, 1).toFixed(2)}
                          </span>
                        </div>
                        {proposta.expand?.margem_lucro_id && (
                          <div className="flex justify-between text-sm text-green-600 dark:text-green-400">
                            <span>
                              Margem de Lucro ({proposta.expand.margem_lucro_id.porcentagem}%)
                            </span>
                            <span>
                              +{' '}
                              {formatCurrency(
                                proposta.valor_total_calculado -
                                  proposta.valor_total_calculado /
                                    (1 + proposta.expand.margem_lucro_id.porcentagem / 100),
                              )}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm text-orange-600 dark:text-orange-400">
                          <span>
                            Impostos ({impostos.reduce((acc, i) => acc + i.porcentagem, 0)}%)
                          </span>
                          <span>Incluso</span>
                        </div>
                      </div>

                      <div className="flex flex-col justify-center space-y-4">
                        <div className="p-4 bg-card border rounded-lg">
                          <span className="text-sm text-muted-foreground block mb-1">
                            Valor Calculado pelo Sistema
                          </span>
                          <span
                            className={`text-2xl font-bold ${isAjustada ? 'line-through text-muted-foreground' : 'text-primary'}`}
                          >
                            {formatCurrency(proposta.valor_total_calculado)}
                          </span>
                        </div>

                        {isAjustada && (
                          <div className="p-4 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900 rounded-lg">
                            <span className="text-sm text-orange-800 dark:text-orange-400 block mb-1 font-medium flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" /> Valor Ajustado Manualmente
                            </span>
                            <span className="text-3xl font-bold text-orange-900 dark:text-orange-300">
                              {formatCurrency(proposta.valor_total_ajustado)}
                            </span>
                          </div>
                        )}

                        {!isAjustada && (
                          <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
                            <span className="text-sm text-primary block mb-1 font-medium">
                              Valor Final a Cobrar
                            </span>
                            <span className="text-3xl font-bold text-primary">
                              {formatCurrency(proposta.valor_total)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-semibold text-sm">Condições Comerciais e Pagamento</h4>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap bg-muted/50 p-3 rounded-md">
                        {proposta.condicoes_pagamento || 'Nenhuma condição informada.'}
                      </p>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Validade:</span> {proposta.validade_dias}{' '}
                          dias
                        </div>
                        <div>
                          <span className="font-medium">Prazo de Execução:</span>{' '}
                          {proposta.prazo_execucao_dias} dias
                        </div>
                      </div>

                      {proposta.condicoes_gerais_customizadas && (
                        <div className="pt-4 border-t">
                          <h4 className="font-semibold text-sm mb-2">Condições Gerais</h4>
                          <div
                            className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md prose prose-sm max-w-none dark:prose-invert"
                            dangerouslySetInnerHTML={{
                              __html: proposta.condicoes_gerais_customizadas,
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="servicos" className="m-0">
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Serviço</TableHead>
                        <TableHead className="text-right">Qtde</TableHead>
                        <TableHead className="text-right">Valor Unit. Base</TableHead>
                        <TableHead className="text-right">Total Item</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {servicos.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium">
                            {s.expand?.servico_id?.nome}
                          </TableCell>
                          <TableCell className="text-right">{s.quantidade}</TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(s.valor_unitario_base)}
                          </TableCell>
                          <TableCell className="text-right font-bold">
                            {formatCurrency(s.valor_total_item)}
                          </TableCell>
                        </TableRow>
                      ))}
                      {servicos.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                            Nenhum serviço
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>

              <TabsContent value="despesas" className="m-0">
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Custo Operacional</TableHead>
                        <TableHead className="text-right">Qtde</TableHead>
                        <TableHead className="text-right">Valor Unit.</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {despesas.map((d) => (
                        <TableRow key={d.id}>
                          <TableCell className="font-medium">
                            {d.expand?.custo_operacional_id?.nome}
                          </TableCell>
                          <TableCell className="text-right">{d.quantidade}</TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(d.valor_unitario)}
                          </TableCell>
                          <TableCell className="text-right font-bold">
                            {formatCurrency(d.valor_total_despesa)}
                          </TableCell>
                        </TableRow>
                      ))}
                      {despesas.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                            Nenhuma despesa
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>

              <TabsContent value="historico" className="m-0">
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Usuário</TableHead>
                        <TableHead>Valor Anterior</TableHead>
                        <TableHead>Novo Valor</TableHead>
                        <TableHead>Justificativa</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {historico.map((h) => (
                        <TableRow key={h.id}>
                          <TableCell className="whitespace-nowrap">
                            {new Date(h.created).toLocaleString('pt-BR')}
                          </TableCell>
                          <TableCell>
                            {h.expand?.usuario_id?.name || h.expand?.usuario_id?.email}
                          </TableCell>
                          <TableCell className="text-muted-foreground line-through">
                            {formatCurrency(h.valor_anterior)}
                          </TableCell>
                          <TableCell className="font-bold text-orange-600 dark:text-orange-400">
                            {formatCurrency(h.valor_novo)}
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate" title={h.justificativa}>
                            {h.justificativa}
                          </TableCell>
                        </TableRow>
                      ))}
                      {historico.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            Nenhum ajuste manual registrado.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Dados do Cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground block text-xs">Nome / Razão Social</span>
                <span className="font-medium">{proposta.expand?.cliente_id?.nome}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-xs">CPF/CNPJ</span>
                <span>{proposta.expand?.cliente_id?.cpf_cnpj}</span>
              </div>
              {proposta.expand?.cliente_id?.email && (
                <div>
                  <span className="text-muted-foreground block text-xs">Email</span>
                  <span>{proposta.expand?.cliente_id?.email}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Subcadastro (Obra/Imóvel)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground block text-xs">Descrição</span>
                <span className="font-medium">{proposta.expand?.subcadastro_id?.descricao}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-xs">Tipo</span>
                <span className="capitalize">
                  {proposta.expand?.subcadastro_id?.tipo?.replace('_', ' ')}
                </span>
              </div>
              {proposta.expand?.subcadastro_id?.endereco && (
                <div>
                  <span className="text-muted-foreground block text-xs">Local</span>
                  <span>
                    {proposta.expand?.subcadastro_id?.endereco},{' '}
                    {proposta.expand?.subcadastro_id?.cidade}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {(fatores.length > 0 || impostos.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Taxas e Fatores</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                {fatores.length > 0 && (
                  <div>
                    <span className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-2 block">
                      Multiplicadores
                    </span>
                    <ul className="space-y-2">
                      {fatores.map((f) => (
                        <li key={f.id} className="flex justify-between">
                          <span>
                            {f.expand?.fator_id?.nome} ({f.expand?.nivel_id?.nome})
                          </span>
                          <span className="font-medium">x{f.multiplicador}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {impostos.length > 0 && (
                  <div>
                    <span className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-2 block">
                      Impostos
                    </span>
                    <ul className="space-y-2">
                      {impostos.map((i) => (
                        <li key={i.id} className="flex justify-between">
                          <span>{i.expand?.imposto_taxa_id?.nome}</span>
                          <span className="font-medium">{i.porcentagem}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {(proposta.observacoes_internas || proposta.observacoes_cliente) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Observações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                {proposta.observacoes_cliente && (
                  <div>
                    <span className="font-semibold block text-xs text-muted-foreground">
                      Visível para o Cliente
                    </span>
                    <p className="mt-1 bg-muted p-2 rounded whitespace-pre-wrap">
                      {proposta.observacoes_cliente}
                    </p>
                  </div>
                )}
                {proposta.observacoes_internas && (
                  <div>
                    <span className="font-semibold block text-xs text-muted-foreground">
                      Uso Interno
                    </span>
                    <p className="mt-1 bg-orange-50 dark:bg-orange-950/30 text-orange-800 dark:text-orange-200 p-2 rounded whitespace-pre-wrap">
                      {proposta.observacoes_internas}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
