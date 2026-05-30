import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useToast } from '@/hooks/use-toast'
import { ProjetoCrm, createProjeto, updateProjeto, deleteProjeto } from '@/services/projetos_crm'
import pb from '@/lib/pocketbase/client'
import { extractFieldErrors, getErrorMessage } from '@/lib/pocketbase/errors'

const formSchema = z.object({
  titulo: z.string().min(1, 'Título é obrigatório').max(100, 'Máximo de 100 caracteres'),
  ordem_servico_id: z.string().min(1, 'Ordem de serviço é obrigatória'),
  responsavel_id: z.string().min(1, 'Responsável é obrigatório'),
  status: z.enum(['backlog', 'planejamento', 'em_andamento', 'aguardando_cliente', 'concluido']),
  prioridade: z.enum(['baixa', 'media', 'alta', 'critica']),
  descricao: z.string().optional(),
  data_vencimento: z.string().optional(),
  anotacoes: z.string().optional(),
})

interface Props {
  projeto: ProjetoCrm | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function ProjetoFormDialog({ projeto, open, onOpenChange, onSuccess }: Props) {
  const { toast } = useToast()
  const [users, setUsers] = useState<any[]>([])
  const [ordens, setOrdens] = useState<any[]>([])
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      titulo: '',
      ordem_servico_id: '',
      responsavel_id: '',
      status: 'backlog',
      prioridade: 'media',
      descricao: '',
      data_vencimento: '',
      anotacoes: '',
    },
  })

  useEffect(() => {
    if (open) {
      pb.collection('users').getFullList().then(setUsers)
      pb.collection('ordens_servico').getFullList({ expand: 'cliente_id' }).then(setOrdens)
      setFiles([])
      if (projeto) {
        form.reset({
          titulo: projeto.titulo,
          ordem_servico_id: projeto.ordem_servico_id,
          responsavel_id: projeto.responsavel_id,
          status: projeto.status,
          prioridade: projeto.prioridade,
          descricao: projeto.descricao || '',
          data_vencimento: projeto.data_vencimento ? projeto.data_vencimento.substring(0, 10) : '',
          anotacoes: projeto.anotacoes || '',
        })
      } else {
        form.reset({
          titulo: '',
          ordem_servico_id: '',
          responsavel_id: pb.authStore.model?.id || '',
          status: 'backlog',
          prioridade: 'media',
          descricao: '',
          data_vencimento: '',
          anotacoes: '',
        })
      }
    }
  }, [open, projeto, form])

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true)
    try {
      if (projeto) {
        const payload: Partial<ProjetoCrm> = {
          titulo: values.titulo,
          ordem_servico_id: values.ordem_servico_id,
          responsavel_id: values.responsavel_id,
          status: values.status,
          prioridade: values.prioridade,
          descricao: values.descricao,
          data_vencimento: values.data_vencimento ? `${values.data_vencimento}T12:00:00.000Z` : '',
          anotacoes: values.anotacoes,
        }
        await updateProjeto(projeto.id, payload)
        toast({ title: 'Tarefa salva com sucesso!' })
      } else {
        const formData = new FormData()
        Object.entries(values).forEach(([key, value]) => {
          if (key === 'data_vencimento') {
            if (value) formData.append(key, `${value}T12:00:00.000Z`)
            return
          }
          if (value !== undefined && value !== null) {
            formData.append(key, String(value))
          }
        })
        files.forEach((f) => formData.append('documentos', f))
        formData.append('created_by', pb.authStore.model?.id || '')
        await createProjeto(formData)
        toast({ title: 'Tarefa salva com sucesso!' })
      }
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      const fieldErrors = extractFieldErrors(error)
      if (Object.keys(fieldErrors).length > 0) {
        Object.entries(fieldErrors).forEach(([field, msg]) => {
          form.setError(field as any, { type: 'server', message: msg })
        })
        toast({
          title: 'Erro de validação',
          description: 'Verifique os campos do formulário',
          variant: 'destructive',
        })
      } else {
        toast({ title: 'Erro', description: getErrorMessage(error), variant: 'destructive' })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!projeto || !confirm('Deseja excluir esta tarefa?')) return
    setLoading(true)
    try {
      await deleteProjeto(projeto.id)
      toast({ title: 'Tarefa excluída' })
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      toast({ title: 'Erro', description: error.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar/Editar Tarefa</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="titulo"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Título</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ordem_servico_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ordem de Serviço</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ordens.map((o) => (
                          <SelectItem key={o.id} value={o.id}>
                            {o.numero_controle} - {o.expand?.cliente_id?.nome}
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
                name="responsavel_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {users.map((u) => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.name || u.email}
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
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="backlog">Backlog</SelectItem>
                        <SelectItem value="planejamento">Planejamento</SelectItem>
                        <SelectItem value="em_andamento">Em Andamento</SelectItem>
                        <SelectItem value="aguardando_cliente">Aguardando Cliente</SelectItem>
                        <SelectItem value="concluido">Concluído</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prioridade"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Prioridade</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex flex-wrap gap-4"
                      >
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="baixa" />
                          </FormControl>
                          <FormLabel className="font-normal text-green-700 dark:text-green-400">
                            Baixa
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="media" />
                          </FormControl>
                          <FormLabel className="font-normal text-yellow-700 dark:text-yellow-400">
                            Média
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="alta" />
                          </FormControl>
                          <FormLabel className="font-normal text-red-700 dark:text-red-400">
                            Alta
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="critica" />
                          </FormControl>
                          <FormLabel className="font-normal text-purple-700 dark:text-purple-400">
                            Crítica
                          </FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="data_vencimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Vencimento</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex flex-col gap-2">
                <FormLabel>Anexos (Máx 50MB)</FormLabel>
                <Input
                  type="file"
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                />
                {projeto?.documentos && projeto.documentos.length > 0 && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {projeto.documentos.length} arquivo(s) anexado(s).
                  </div>
                )}
              </div>
              <FormField
                control={form.control}
                name="descricao"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="resize-none" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="anotacoes"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Anotações (Histórico)</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="resize-none" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex justify-between pt-4">
              {projeto ? (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={loading}
                >
                  Excluir
                </Button>
              ) : (
                <div />
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={loading}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading}>
                  Salvar
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
