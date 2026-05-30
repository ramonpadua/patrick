import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { MapPin, Clock, User, CheckCircle, XCircle, Send, MessageCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { updateEvento, sendEventoWhatsApp, sendEventoEmail, Evento } from '@/services/eventos'
import { toast } from 'sonner'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  evento: Evento
  onEdit: () => void
  onSuccess: () => void
}

export function EventoDetailsDialog({ open, onOpenChange, evento, onEdit, onSuccess }: Props) {
  const [loading, setLoading] = useState(false)

  const getLinkToSource = (ev: any) => {
    if (!ev.source_id) return '#'
    switch (ev.vinculado_a) {
      case 'crm_atendimento':
        return `/propostas/${ev.source_id}`
      case 'administrativo':
        return `/contratos/${ev.source_id}`
      case 'projeto':
        return `/kanban?highlight=${ev.source_id}`
      case 'financeiro':
        return `/financeiro?highlight=${ev.source_id}`
      default:
        return '#'
    }
  }

  const handleStatusChange = async (status: 'concluido' | 'cancelado') => {
    setLoading(true)
    try {
      await updateEvento(evento.id, { status })
      toast.success(`Evento marcado como ${status}`)
      onSuccess()
    } catch {
      toast.error('Erro ao atualizar status')
    } finally {
      setLoading(false)
    }
  }

  const handleWhatsApp = async () => {
    try {
      await sendEventoWhatsApp(evento.id)
      toast.success('Notificação via WhatsApp enviada')
    } catch {
      toast.error('Erro ao enviar WhatsApp')
    }
  }

  const handleEmail = async () => {
    try {
      await sendEventoEmail(evento.id)
      toast.success('Notificação via Email enviada')
    } catch {
      toast.error('Erro ao enviar Email')
    }
  }

  const date = new Date(evento.data_hora)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="flex justify-between items-start pr-6">
            <DialogTitle className="text-xl">{evento.titulo}</DialogTitle>
            <Badge
              variant={
                evento.status === 'concluido'
                  ? 'default'
                  : evento.status === 'cancelado'
                    ? 'destructive'
                    : 'secondary'
              }
            >
              {evento.status}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {(evento as any).source_id && (
            <div className="bg-primary/5 p-3 rounded-md flex items-center justify-between border border-primary/20">
              <span className="text-sm font-medium text-primary">
                Registro Vinculado ao Sistema
              </span>
              <Button asChild variant="outline" size="sm" className="h-8 bg-background">
                <Link to={getLinkToSource(evento)}>
                  Acessar Origem <ExternalLink className="w-3 h-3 ml-2" />
                </Link>
              </Button>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center text-muted-foreground">
              <Clock className="w-4 h-4 mr-2" />
              {format(date, "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })} ({evento.duracao_minutos}{' '}
              min)
            </div>
            {evento.local && (
              <div className="flex items-center text-muted-foreground">
                <MapPin className="w-4 h-4 mr-2" />
                {evento.local}
              </div>
            )}
            <div className="flex items-center text-muted-foreground col-span-2">
              <User className="w-4 h-4 mr-2" />
              Responsável:{' '}
              {evento.expand?.responsavel_id?.name || evento.expand?.responsavel_id?.email || 'N/A'}
            </div>
            {evento.expand?.cliente_id && (
              <div className="flex items-center text-muted-foreground col-span-2">
                <User className="w-4 h-4 mr-2" />
                Cliente: {evento.expand?.cliente_id?.nome}
              </div>
            )}
          </div>

          {evento.descricao && (
            <div className="mt-4 p-3 bg-muted/40 rounded-md text-sm whitespace-pre-wrap">
              {evento.descricao}
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <div className="flex gap-2 w-full sm:w-auto">
            {evento.status === 'agendado' && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleWhatsApp}
                  title="Enviar WhatsApp"
                >
                  <MessageCircle className="w-4 h-4 text-green-600" />
                </Button>
                <Button size="sm" variant="outline" onClick={handleEmail} title="Enviar Email">
                  <Send className="w-4 h-4 text-blue-600" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                  onClick={() => handleStatusChange('concluido')}
                  disabled={loading}
                >
                  <CheckCircle className="w-4 h-4 mr-1" /> Concluir
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => handleStatusChange('cancelado')}
                  disabled={loading}
                >
                  <XCircle className="w-4 h-4 mr-1" /> Cancelar
                </Button>
              </>
            )}
            <Button size="sm" variant="secondary" onClick={onEdit}>
              Editar
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
