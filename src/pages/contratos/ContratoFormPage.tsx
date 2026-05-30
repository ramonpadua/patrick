import { useState, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import pb from '@/lib/pocketbase/client'
import { RichTextEditor } from '@/components/RichTextEditor'

const formSchema = z
  .object({
    modelo_contrato_id: z.string().min(1, 'Selecione um modelo'),
    data_inicio: z.string().min(1, 'Obrigatório'),
    data_fim: z.string().min(1, 'Obrigatório'),
    conteudo_contrato: z.string().min(100, 'O contrato deve ter pelo menos 100 caracteres'),
  })
  .refine((data) => new Date(data.data_fim) >= new Date(data.data_inicio), {
    message: 'Data Fim deve ser maior ou igual a Data Início',
    path: ['data_fim'],
  })

export default function ContratoFormPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const propostaId = searchParams.get('proposta_id')
  const navigate = useNavigate()
  const { toast } = useToast()

  const [modelos, setModelos] = useState<any[]>([])
  const [proposta, setProposta] = useState<any>(null)
  const [clienteCompleto, setClienteCompleto] = useState<any>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { modelo_contrato_id: '', data_inicio: '', data_fim: '', conteudo_contrato: '' },
  })

  useEffect(() => {
    pb.collection('modelos_contrato')
      .getFullList({ filter: 'ativo = true' })
      .then((res) => setModelos(res))

    if (id) {
      pb.collection('contratos')
        .getOne(id)
        .then((record) => {
          form.reset({
            modelo_contrato_id: record.modelo_contrato_id,
            data_inicio: record.data_inicio.split(' ')[0],
            data_fim: record.data_fim.split(' ')[0],
            conteudo_contrato: record.conteudo_contrato,
          })
          if (record.cliente_id) {
            pb.send(`/backend/v1/cliente/${record.cliente_id}/dados-completos`, { method: 'GET' })
              .then(setClienteCompleto)
              .catch(console.error)
          }
        })
    } else if (propostaId) {
      pb.collection('propostas')
        .getOne(propostaId, { expand: 'cliente_id,subcadastro_id,servicos_ids' })
        .then((res) => {
          setProposta(res)
          if (res.cliente_id) {
            pb.send(`/backend/v1/cliente/${res.cliente_id}/dados-completos`, { method: 'GET' })
              .then(setClienteCompleto)
              .catch(console.error)
          }
        })
    }
  }, [id, propostaId, form])

  const gerarConteudo = (modeloId: string) => {
    const modelo = modelos.find((m) => m.id === modeloId)
    if (!modelo || !proposta) return

    const c = proposta.expand?.cliente_id || {}
    const imv = proposta.expand?.subcadastro_id || {}
    const servicos = (proposta.expand?.servicos_ids || [])
      .map((s: any) => `- ${s.nome}: R$ ${s.valor_base?.toLocaleString('pt-BR')}`)
      .join('<br/>')

    let txt = modelo.conteudo_template

    const rep = clienteCompleto?.representante_legal || {}
    const contato = clienteCompleto?.pessoa_contato || {}

    txt = txt.replace(/\{\{CLIENTE_NOME\}\}/g, c.nome || '')
    txt = txt.replace(/\{\{CLIENTE_CNPJ\}\}/g, c.cpf_cnpj || '')
    txt = txt.replace(/\{\{CLIENTE_ENDERECO\}\}/g, c.endereco || '')

    txt = txt.replace(/\{\{REP_NOME\}\}/g, rep.nome || '')
    txt = txt.replace(/\{\{REP_CPF\}\}/g, rep.cpf || '')
    txt = txt.replace(/\{\{REP_RG\}\}/g, rep.rg || '')
    txt = txt.replace(/\{\{CONTATO_NOME\}\}/g, contato.nome || '')
    txt = txt.replace(/\{\{CONTATO_TELEFONE\}\}/g, contato.telefone || '')
    txt = txt.replace(/\{\{IMOVEL_ENDERECO\}\}/g, imv.endereco || '')
    txt = txt.replace(/\{\{IMOVEL_AREA\}\}/g, imv.area_m2 || '')
    txt = txt.replace(/\{\{IMOVEL_MATRICULA\}\}/g, imv.matricula_ou_transcricao || '')
    txt = txt.replace(/\{\{SERVICOS_LISTA\}\}/g, servicos)
    txt = txt.replace(
      /\{\{VALOR_TOTAL\}\}/g,
      proposta.valor_total?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) || '',
    )
    txt = txt.replace(/\{\{CONDICOES_PAGAMENTO\}\}/g, proposta.condicoes_pagamento || '')
    txt = txt.replace(/\{\{PRAZO_EXECUCAO\}\}/g, proposta.prazo_execucao_dias || '')

    txt = txt.replace(
      /\{\{DATA_INICIO\}\}/g,
      form.getValues('data_inicio')
        ? new Date(form.getValues('data_inicio') + 'T12:00:00').toLocaleDateString('pt-BR')
        : '[DATA DE INÍCIO]',
    )
    txt = txt.replace(
      /\{\{DATA_FIM\}\}/g,
      form.getValues('data_fim')
        ? new Date(form.getValues('data_fim') + 'T12:00:00').toLocaleDateString('pt-BR')
        : '[DATA DE TÉRMINO]',
    )

    form.setValue('conteudo_contrato', txt, { shouldValidate: true })
  }

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      const modelo = modelos.find((m) => m.id === data.modelo_contrato_id)
      const payload = {
        ...data,
        data_inicio: data.data_inicio + ' 12:00:00.000Z',
        data_fim: data.data_fim + ' 12:00:00.000Z',
      }

      if (id) {
        await pb.collection('contratos').update(id, payload)
        toast({ title: 'Contrato atualizado' })
        navigate(`/contratos/${id}`)
      } else {
        const created = await pb.collection('contratos').create({
          ...payload,
          proposta_id: propostaId,
          cliente_id: proposta.cliente_id,
          tipo_contrato: modelo?.tipo,
          status: 'rascunho',
        })
        toast({ title: 'Contrato criado com sucesso' })
        navigate(`/contratos/${created.id}`)
      }
    } catch (err: any) {
      toast({ title: 'Erro ao salvar', description: err.message, variant: 'destructive' })
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-3xl font-bold">{id ? 'Editar Contrato' : 'Novo Contrato'}</h1>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações Iniciais</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="modelo_contrato_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Modelo de Contrato</FormLabel>
                    <Select
                      onValueChange={(val) => {
                        field.onChange(val)
                        if (!id) gerarConteudo(val)
                      }}
                      value={field.value}
                      disabled={!!id}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um modelo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {modelos.map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="data_inicio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Início</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="data_fim"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Fim</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Conteúdo do Contrato</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="conteudo_contrato"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <RichTextEditor value={field.value} onChange={field.onChange} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>
              Cancelar
            </Button>
            <Button type="submit">
              <Save className="w-4 h-4 mr-2" /> Salvar
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
