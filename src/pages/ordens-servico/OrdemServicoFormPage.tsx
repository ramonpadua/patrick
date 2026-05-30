import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import pb from '@/lib/pocketbase/client'
import { createOrdemServico, updateOrdemServico, getOrdemServico } from '@/services/ordens_servico'

const formSchema = z
  .object({
    contrato_id: z.string().min(1, 'Contrato é obrigatório'),
    cliente_id: z.string().min(1, 'Cliente é obrigatório'),
    servicos_ids: z.array(z.string()).min(1, 'Selecione pelo menos um serviço'),
    responsaveis_ids: z.array(z.string()).optional(),
    data_inicio_previsto: z.string().optional(),
    data_fim_previsto: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.data_inicio_previsto && data.data_fim_previsto) {
        return new Date(data.data_fim_previsto) >= new Date(data.data_inicio_previsto)
      }
      return true
    },
    {
      message: 'Data final não pode ser anterior à data inicial',
      path: ['data_fim_previsto'],
    },
  )

type FormValues = z.infer<typeof formSchema>

export default function OrdemServicoFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [loading, setLoading] = useState(false)
  const [clientes, setClientes] = useState<any[]>([])
  const [contratos, setContratos] = useState<any[]>([])
  const [servicos, setServicos] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      contrato_id: '',
      cliente_id: '',
      servicos_ids: [],
      responsaveis_ids: [],
      data_inicio_previsto: '',
      data_fim_previsto: '',
    },
  })

  useEffect(() => {
    const loadDependencies = async () => {
      try {
        const [c, k, s, u] = await Promise.all([
          pb.collection('clientes').getFullList(),
          pb.collection('contratos').getFullList({ expand: 'proposta_id' }),
          pb.collection('servicos').getFullList(),
          pb.collection('users').getFullList(),
        ])
        setClientes(c)
        setContratos(k)
        setServicos(s)
        setUsers(u)

        if (id) {
          const os = await getOrdemServico(id)
          form.reset({
            contrato_id: os.contrato_id,
            cliente_id: os.cliente_id,
            servicos_ids: os.servicos_ids,
            responsaveis_ids: os.responsaveis_ids || [],
            data_inicio_previsto: os.data_inicio_previsto
              ? os.data_inicio_previsto.substring(0, 10)
              : '',
            data_fim_previsto: os.data_fim_previsto ? os.data_fim_previsto.substring(0, 10) : '',
          })
        }
      } catch (err) {
        console.error(err)
        toast({ title: 'Erro', description: 'Erro ao carregar dados', variant: 'destructive' })
      }
    }
    loadDependencies()
  }, [id, form, toast])

  const onSubmit = async (data: FormValues) => {
    try {
      setLoading(true)

      const payload = {
        ...data,
        data_inicio_previsto: data.data_inicio_previsto
          ? new Date(data.data_inicio_previsto).toISOString()
          : undefined,
        data_fim_previsto: data.data_fim_previsto
          ? new Date(data.data_fim_previsto).toISOString()
          : undefined,
      }

      if (id) {
        await updateOrdemServico(id, payload)
        toast({ title: 'Sucesso', description: 'Ordem de serviço atualizada.' })
      } else {
        await createOrdemServico(payload)
        toast({ title: 'Sucesso', description: 'Ordem de serviço criada.' })
      }
      navigate('/ordens-servico')
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Falha ao salvar ordem de serviço',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  // Handle auto-fill when contrato changes
  const watchContratoId = form.watch('contrato_id')
  useEffect(() => {
    if (watchContratoId && !id) {
      const contrato = contratos.find((c) => c.id === watchContratoId)
      if (contrato) {
        form.setValue('cliente_id', contrato.cliente_id)
        if (contrato.data_inicio)
          form.setValue('data_inicio_previsto', contrato.data_inicio.substring(0, 10))
        if (contrato.data_fim)
          form.setValue('data_fim_previsto', contrato.data_fim.substring(0, 10))

        if (contrato.expand?.proposta_id?.servicos_ids) {
          form.setValue('servicos_ids', contrato.expand.proposta_id.servicos_ids)
        }
      }
    }
  }, [watchContratoId, contratos, form, id])

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">
          {id ? 'Editar Ordem de Serviço' : 'Nova Ordem de Serviço'}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações Principais</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="contrato_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contrato Base</FormLabel>
                      <Select disabled={!!id} onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o contrato" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {contratos.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.numero_controle || `Contrato ${c.id}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cliente_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cliente</FormLabel>
                      <Select disabled={!!id} onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o cliente" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clientes.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="servicos_ids"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Serviços a Executar</FormLabel>
                    <div className="grid grid-cols-2 gap-2 border rounded-md p-4">
                      {servicos.map((s) => (
                        <label key={s.id} className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300"
                            checked={field.value?.includes(s.id)}
                            onChange={(e) => {
                              const checked = e.target.checked
                              field.onChange(
                                checked
                                  ? [...(field.value || []), s.id]
                                  : field.value?.filter((val) => val !== s.id),
                              )
                            }}
                          />
                          {s.nome}
                        </label>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="data_inicio_previsto"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Início Previsto</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="data_fim_previsto"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fim Previsto</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="responsaveis_ids"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsáveis</FormLabel>
                    <div className="grid grid-cols-2 gap-2 border rounded-md p-4 max-h-48 overflow-auto">
                      {users.map((u) => (
                        <label key={u.id} className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300"
                            checked={field.value?.includes(u.id)}
                            onChange={(e) => {
                              const checked = e.target.checked
                              field.onChange(
                                checked
                                  ? [...(field.value || []), u.id]
                                  : field.value?.filter((val) => val !== u.id),
                              )
                            }}
                          />
                          {u.name || u.email}
                        </label>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Salvando...' : 'Salvar Ordem de Serviço'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
