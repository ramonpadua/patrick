import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Save, Send, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import pb from '@/lib/pocketbase/client'
import { PropostaProvider, useProposta } from './PropostaContext'
import { ServicosTab } from './components/ServicosTab'
import { DespesasTab } from './components/DespesasTab'
import { PrecificacaoTab } from './components/PrecificacaoTab'
import { CondicoesTab } from './components/CondicoesTab'
import { ResumoTab } from './components/ResumoTab'

function PropostaFormContent() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { data, setData, options, setOptions, visitedTabs, setVisitedTabs } = useProposta()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [cls, srvs, deps, fts, nivs, mgs, imps, unis, condsGerais] = await Promise.all([
          pb.collection('clientes').getFullList({ sort: 'nome' }),
          pb.collection('servicos').getFullList({ filter: 'ativo=true', sort: 'nome' }),
          pb.collection('custos_operacionais').getFullList({ filter: 'ativo=true', sort: 'nome' }),
          pb.collection('fatores_multiplicacao').getFullList({ filter: 'ativo=true' }),
          pb.collection('niveis_fator').getFullList(),
          pb.collection('margens_lucro').getFullList({ filter: 'ativo=true' }),
          pb.collection('impostos_taxas').getFullList({ filter: 'ativo=true' }),
          pb.collection('unidades_medida').getFullList({ filter: 'ativo=true' }),
          pb.collection('condicoes_gerais').getFullList({ filter: 'ativo=true' }),
        ])
        setOptions({
          clientes: cls,
          servicosList: srvs,
          despesasList: deps,
          fatoresList: fts,
          niveisList: nivs,
          margensList: mgs,
          impostosList: imps,
          unidadesMedida: unis,
          condicoesGerais: condsGerais,
          subcadastros: [],
        })

        if (id) {
          const record = await pb.collection('propostas').getOne(id)
          const [sR, dR, fR, iR] = await Promise.all([
            pb
              .collection('proposta_servicos')
              .getFullList({ filter: `proposta_id='${id}'`, expand: 'servico_id' }),
            pb
              .collection('proposta_despesas')
              .getFullList({ filter: `proposta_id='${id}'`, expand: 'custo_operacional_id' }),
            pb.collection('proposta_fatores').getFullList({ filter: `proposta_id='${id}'` }),
            pb.collection('proposta_impostos_taxas').getFullList({ filter: `proposta_id='${id}'` }),
          ])

          setData({
            ...data,
            cliente_id: record.cliente_id,
            subcadastro_id: record.subcadastro_id,
            condicoes_pagamento: record.condicoes_pagamento,
            condicoes_gerais_customizadas: record.condicoes_gerais_customizadas || '',
            validade_dias: record.validade_dias,
            prazo_execucao_dias: record.prazo_execucao_dias,
            observacoes_internas: record.observacoes_internas || '',
            observacoes_cliente: record.observacoes_cliente || '',
            margem_lucro_id: record.margem_lucro_id || '',
            valor_total_calculado: record.valor_total_calculado || record.valor_total,
            valor_total_ajustado: record.valor_total_ajustado || 0,
            valor_total: record.valor_total,
            status: record.status,
            servicos: sR.map((x) => ({
              servico_id: x.servico_id,
              nome: x.expand?.servico_id?.nome,
              categoria_id: x.expand?.servico_id?.categoria_id,
              quantidade: x.quantidade,
              unidade_medida_id: x.unidade_medida_id || '',
              valor_unitario_base: x.valor_unitario_base,
              valor_total_item: x.valor_total_item,
              fatores_aplicados_json: x.fatores_aplicados_json,
            })),
            despesas: dR.map((x) => ({
              custo_operacional_id: x.custo_operacional_id,
              nome: x.expand?.custo_operacional_id?.nome,
              quantidade: x.quantidade,
              valor_unitario: x.valor_unitario,
              valor_total_despesa: x.valor_total_despesa,
            })),
            fatores: fR.map((x) => ({
              fator_id: x.fator_id,
              nivel_id: x.nivel_id,
              multiplicador: x.multiplicador,
            })),
            impostos: iR.map((x) => ({
              imposto_taxa_id: x.imposto_taxa_id,
              porcentagem: x.porcentagem,
              valor_calculado: x.valor_calculado,
            })),
          })

          setVisitedTabs(new Set(['servicos', 'despesas', 'fatores', 'condicoes', 'resumo']))
        }
      } catch (e) {
        console.error(e)
      }
      setLoading(false)
    }
    loadAll()
  }, [id])

  useEffect(() => {
    if (data.cliente_id) {
      pb.collection('subcadastros')
        .getFullList({ filter: `cliente_id='${data.cliente_id}'` })
        .then((s) => setOptions((o: any) => ({ ...o, subcadastros: s })))
    }
  }, [data.cliente_id])

  useEffect(() => {
    if (loading) return

    const custoServicos = data.servicos.reduce(
      (acc: number, s: any) => acc + (Number(s.valor_total_item) || 0),
      0,
    )
    const custoDespesas = data.despesas.reduce(
      (acc: number, d: any) => acc + (Number(d.valor_total_despesa) || 0),
      0,
    )

    let multiplicadorTotal = 1
    data.fatores.forEach((f: any) => {
      multiplicadorTotal *= Number(f.multiplicador) || 1
    })

    const subtotalServicos = custoServicos * multiplicadorTotal
    const subtotal = subtotalServicos + custoDespesas

    const margemObj = options.margensList.find((m: any) => m.id === data.margem_lucro_id)
    const margemPorcentagem = margemObj ? Number(margemObj.porcentagem) || 0 : 0
    const valorMargem = subtotal * (margemPorcentagem / 100)

    const subtotalComMargem = subtotal + valorMargem

    let totalImpostos = 0
    const impostosCalculados = data.impostos.map((i: any) => {
      const porcentagem = Number(i.porcentagem) || 0
      const valor_calculado = subtotalComMargem * (porcentagem / 100)
      totalImpostos += valor_calculado
      return { ...i, valor_calculado }
    })

    const valorTotalCalculado = subtotalComMargem + totalImpostos
    const valorTotal =
      data.valor_total_ajustado > 0 ? data.valor_total_ajustado : valorTotalCalculado

    const hasImpostoChanged = data.impostos.some(
      (imp: any, idx: number) =>
        Number(impostosCalculados[idx]?.valor_calculado || 0).toFixed(2) !==
        Number(imp.valor_calculado || 0).toFixed(2),
    )

    if (
      Number(data.valor_total_calculado || 0).toFixed(2) !==
        Number(valorTotalCalculado).toFixed(2) ||
      Number(data.valor_total || 0).toFixed(2) !== Number(valorTotal).toFixed(2) ||
      hasImpostoChanged
    ) {
      setData((prev: any) => ({
        ...prev,
        valor_total_calculado: Number(valorTotalCalculado.toFixed(2)),
        valor_total: Number(valorTotal.toFixed(2)),
        impostos: impostosCalculados.map((i) => ({
          ...i,
          valor_calculado: Number(i.valor_calculado.toFixed(2)),
        })),
      }))
    }
  }, [
    data.servicos,
    data.despesas,
    data.fatores,
    data.margem_lucro_id,
    data.impostos,
    data.valor_total_ajustado,
    options.margensList,
    loading,
    setData,
  ])

  const requiredTabs = ['servicos', 'despesas', 'fatores', 'condicoes', 'resumo']
  const canSaveFull = requiredTabs.every((t) => visitedTabs.has(t))

  const handleSave = async (statusOverride?: string) => {
    if (!data.cliente_id || !data.subcadastro_id || data.servicos.length === 0) {
      return toast({
        title: 'Preencha cliente, subcadastro e adicione serviços',
        variant: 'destructive',
      })
    }
    if (data.valor_total_ajustado > 0 && !data.justificativa_ajuste) {
      return toast({
        title: 'Justificativa é obrigatória para ajustes manuais',
        variant: 'destructive',
      })
    }

    try {
      const payload = { ...data }
      if (statusOverride) payload.status = statusOverride

      payload.valor_total_calculado = Number(payload.valor_total_calculado) || 0
      payload.valor_total_ajustado = Number(payload.valor_total_ajustado) || 0
      payload.valor_total = Number(payload.valor_total) || 0

      payload.servicos = payload.servicos.map((s: any) => ({
        ...s,
        quantidade: Number(s.quantidade) || 0,
        valor_unitario_base: Number(s.valor_unitario_base) || 0,
        valor_total_item: Number(s.valor_total_item) || 0,
      }))

      payload.despesas = payload.despesas.map((d: any) => ({
        ...d,
        quantidade: Number(d.quantidade) || 0,
        valor_unitario: Number(d.valor_unitario) || 0,
        valor_total_despesa: Number(d.valor_total_despesa) || 0,
      }))

      payload.fatores = payload.fatores.map((f: any) => ({
        ...f,
        multiplicador: Number(f.multiplicador) || 0,
      }))

      payload.impostos = payload.impostos.map((i: any) => ({
        ...i,
        porcentagem: Number(i.porcentagem) || 0,
        valor_calculado: Number(i.valor_calculado) || 0,
      }))

      if (id) {
        await pb.send(`/backend/v1/propostas/advanced/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        toast({ title: 'Proposta atualizada' })
      } else {
        const res = await pb.send('/backend/v1/propostas/advanced', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        toast({ title: 'Proposta criada' })
        navigate(`/propostas/${res.id}`)
        return
      }
      if (statusOverride !== 'rascunho') {
        navigate('/propostas')
      }
    } catch (err: any) {
      const msg = getErrorMessage(err)
      toast({ title: 'Erro ao salvar', description: msg, variant: 'destructive' })
    }
  }

  const handleTabChange = (val: string) => {
    setVisitedTabs((prev: any) => new Set(prev).add(val))
  }

  if (loading) return <div className="p-8 text-center">Carregando formulário...</div>

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in-up pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-3xl font-bold">
            {id ? 'Editar Proposta' : 'Nova Proposta Avançada'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => handleSave('rascunho')}>
            <Save className="w-4 h-4 mr-2" /> Salvar Rascunho
          </Button>
          {id && (
            <Button variant="outline" asChild>
              <Link to={`/propostas/${id}/imprimir`} target="_blank">
                <Eye className="w-4 h-4 mr-2" /> Visualizar
              </Link>
            </Button>
          )}
          <Button disabled={!canSaveFull} variant="default" onClick={() => handleSave()}>
            Salvar
          </Button>
          <Button disabled={!canSaveFull} onClick={() => handleSave('enviada')}>
            <Send className="w-4 h-4 mr-2" /> Enviar
          </Button>
        </div>
      </div>

      {!canSaveFull && (
        <div className="bg-blue-50 text-blue-800 p-3 rounded-md text-sm">
          Por favor, navegue por todas as abas (Serviços, Despesas, Fatores e Impostos, Condições,
          Resumo Final) para habilitar o envio e o salvamento final.
        </div>
      )}

      <div className="bg-card border rounded-lg p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>Cliente *</Label>
            <Select
              value={data.cliente_id}
              onValueChange={(v) => setData({ ...data, cliente_id: v, subcadastro_id: '' })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um cliente" />
              </SelectTrigger>
              <SelectContent>
                {options.clientes.map((c: any) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Subcadastro (Obra/Imóvel) *</Label>
            <Select
              disabled={!data.cliente_id}
              value={data.subcadastro_id}
              onValueChange={(v) => setData({ ...data, subcadastro_id: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um subcadastro" />
              </SelectTrigger>
              <SelectContent>
                {options.subcadastros.map((s: any) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.descricao}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Tabs defaultValue="servicos" onValueChange={handleTabChange}>
          <TabsList className="w-full justify-start h-auto flex-wrap bg-muted">
            <TabsTrigger value="servicos">Serviços</TabsTrigger>
            <TabsTrigger value="despesas">Despesas</TabsTrigger>
            <TabsTrigger value="fatores">Fatores e Impostos</TabsTrigger>
            <TabsTrigger value="condicoes">Condições</TabsTrigger>
            <TabsTrigger value="resumo">Resumo Final</TabsTrigger>
          </TabsList>

          <div className="pt-6">
            <TabsContent value="servicos">
              <ServicosTab />
            </TabsContent>
            <TabsContent value="despesas">
              <DespesasTab />
            </TabsContent>
            <TabsContent value="fatores">
              <PrecificacaoTab />
            </TabsContent>
            <TabsContent value="condicoes">
              <CondicoesTab />
            </TabsContent>
            <TabsContent value="resumo">
              <ResumoTab />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}

export default function PropostaFormPageWrapper() {
  return (
    <PropostaProvider>
      <PropostaFormContent />
    </PropostaProvider>
  )
}
