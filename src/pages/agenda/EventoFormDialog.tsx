import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { createEvento, updateEvento, Evento } from '@/services/eventos'
import { extractFieldErrors } from '@/lib/pocketbase/errors'
import pb from '@/lib/pocketbase/client'
import { toast } from 'sonner'

const formSchema = z.object({
  titulo: z.string().min(1, 'Obrigatório').max(255),
  tipo: z.enum(['atendimento', 'reuniao', 'vistoria', 'prazo_entrega', 'prazo_pagamento']),
  data: z.string().min(1, 'Obrigatório'),
  hora: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Hora inválida'),
  duracao_minutos: z.coerce.number().min(1, 'Mínimo 1').default(60),
  responsavel_id: z.string().min(1, 'Obrigatório'),
  cliente_id: z.string().optional(),
  vinculado_a: z.string().optional(),
  descricao: z.string().max(1000).optional(),
  local: z.string().max(255).optional(),
  notificacao_whatsapp: z.boolean().default(false),
  notificacao_email: z.boolean().default(false),
})

type FormValues = z.infer<typeof formSchema>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialDate: Date
  eventoToEdit: Evento | null
  onSuccess: () => void
}

export function EventoFormDialog({
  open,
  onOpenChange,
  initialDate,
  eventoToEdit,
  onSuccess,
}: Props) {
  const [users, setUsers] = useState<any[]>([])
  const [clientes, setClientes] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      titulo: '',
      tipo: 'atendimento',
      data: format(new Date(), 'yyyy-MM-dd'),
      hora: '09:00',
      duracao_minutos: 60,
      responsavel_id: pb.authStore.record?.id || '',
      cliente_id: '',
      vinculado_a: '',
      descricao: '',
      local: '',
      notificacao_whatsapp: false,
      notificacao_email: false,
    },
  })

  useEffect(() => {
    if (open) {
      pb.collection('users').getFullList().then(setUsers).catch(console.error)
      pb.collection('clientes').getFullList().then(setClientes).catch(console.error)

      if (eventoToEdit) {
        const d = new Date(eventoToEdit.data_hora)
        form.reset({
          titulo: eventoToEdit.titulo,
          tipo: eventoToEdit.tipo,
          data: format(d, 'yyyy-MM-dd'),
          hora: format(d, 'HH:mm'),
          duracao_minutos: eventoToEdit.duracao_minutos || 60,
          responsavel_id: eventoToEdit.responsavel_id,
          cliente_id: eventoToEdit.cliente_id || 'none',
          vinculado_a: eventoToEdit.vinculado_a || 'none',
          descricao: eventoToEdit.descricao || '',
          local: eventoToEdit.local || '',
          notificacao_whatsapp: eventoToEdit.notificacao_whatsapp,
          notificacao_email: eventoToEdit.notificacao_email,
        })
      } else {
        form.reset({
          titulo: '',
          tipo: 'atendimento',
          data: format(initialDate, 'yyyy-MM-dd'),
          hora: '09:00',
          duracao_minutos: 60,
          responsavel_id: pb.authStore.record?.id || '',
          cliente_id: 'none',
          vinculado_a: 'none',
          descricao: '',
          local: '',
          notificacao_whatsapp: false,
          notificacao_email: false,
        })
      }
    }
  }, [open, initialDate, eventoToEdit, form])

  const onSubmit = async (data: FormValues) => {
    const eventDate = new Date(`${data.data}T${data.hora}:00`)
    if (!eventoToEdit && eventDate < new Date()) {
      form.setError('data', { message: 'A data/hora deve estar no futuro' })
      return
    }

    setLoading(true)
    try {
      const payload = {
        ...data,
        cliente_id: data.cliente_id === 'none' ? '' : data.cliente_id,
        vinculado_a: data.vinculado_a === 'none' ? '' : data.vinculado_a,
        data_hora: eventDate.toISOString(),
        status: eventoToEdit ? eventoToEdit.status : 'agendado',
        created_by: pb.authStore.record?.id,
      }

      if (eventoToEdit) {
        await updateEvento(eventoToEdit.id, payload as any)
        toast.success('Evento atualizado')
      } else {
        await createEvento(payload as any)
        toast.success('Evento criado')
      }
      onSuccess()
    } catch (err: any) {
      const fieldErrors = extractFieldErrors(err)
      Object.keys(fieldErrors).forEach((k) => {
        form.setError(k as any, { message: fieldErrors[k] })
      })
      toast.error('Erro ao salvar evento')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{eventoToEdit ? 'Editar Evento' : 'Novo Evento'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="titulo"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Título *</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tipo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="atendimento">Atendimento</SelectItem>
                        <SelectItem value="reuniao">Reunião</SelectItem>
                        <SelectItem value="vistoria">Vistoria</SelectItem>
                        <SelectItem value="prazo_entrega">Prazo de Entrega</SelectItem>
                        <SelectItem value="prazo_pagamento">Prazo de Pagamento</SelectItem>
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
                    <FormLabel>Responsável *</FormLabel>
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
                name="data"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-2">
                <FormField
                  control={form.control}
                  name="hora"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hora *</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="duracao_minutos"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duração (min) *</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="cliente_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cliente</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Nenhum" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">Nenhum</SelectItem>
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

              <FormField
                control={form.control}
                name="local"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Local</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="descricao"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="col-span-2 flex gap-6 mt-2 p-4 bg-muted/30 rounded-md border border-border/50">
                <FormField
                  control={form.control}
                  name="notificacao_whatsapp"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="cursor-pointer">Notificar via WhatsApp</FormLabel>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notificacao_email"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="cursor-pointer">Notificar via Email</FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="mr-2"
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Salvando...' : 'Salvar Evento'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
