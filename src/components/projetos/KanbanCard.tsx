import { format, isPast, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Clock, Paperclip, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ProjetoCrm } from '@/services/projetos_crm'

const priorityColors = {
  baixa: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
  media: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
  alta: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
  critica: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
}

interface KanbanCardProps {
  projeto: ProjetoCrm
  onClick: () => void
  onDragStart: (e: React.DragEvent, id: string) => void
}

export function KanbanCard({ projeto, onClick, onDragStart }: KanbanCardProps) {
  const isOverdue =
    projeto.data_vencimento &&
    isPast(new Date(projeto.data_vencimento)) &&
    !isToday(new Date(projeto.data_vencimento)) &&
    projeto.status !== 'concluido'
  const responsavel = projeto.expand?.responsavel_id
  const os = projeto.expand?.ordem_servico_id

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, projeto.id)}
      onClick={onClick}
      className={cn(
        'bg-card p-3 rounded-lg shadow-sm border cursor-grab active:cursor-grabbing hover:border-primary/50 transition-colors',
        isOverdue && 'border-red-300 dark:border-red-800',
      )}
    >
      <div className="flex justify-between items-start mb-2 gap-2">
        <Badge
          variant="outline"
          className={cn(
            'text-xs capitalize font-medium border-0',
            priorityColors[projeto.prioridade],
          )}
        >
          {projeto.prioridade}
        </Badge>
        {isOverdue && (
          <Badge variant="destructive" className="text-[10px] px-1 h-4">
            Atrasado
          </Badge>
        )}
      </div>

      <h4 className="text-sm font-semibold mb-1 text-black dark:text-white leading-tight break-words">
        {projeto.titulo.length > 50 ? projeto.titulo.substring(0, 50) + '...' : projeto.titulo}
      </h4>
      {os && <p className="text-xs text-muted-foreground mb-3 truncate">{os.numero_controle}</p>}

      <div className="flex items-center justify-between mt-auto pt-2 border-t">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {projeto.data_vencimento && (
            <div className={cn(isOverdue && 'text-red-500 font-medium')}>
              {format(new Date(projeto.data_vencimento), 'dd/MM/yyyy', { locale: ptBR })}
            </div>
          )}
          {projeto.documentos && projeto.documentos.length > 0 && (
            <div className="flex items-center gap-1">
              <Paperclip className="w-3 h-3" />
              {projeto.documentos.length}
            </div>
          )}
        </div>

        <Avatar className="w-6 h-6 border">
          <AvatarImage
            src={
              responsavel?.avatar
                ? `/api/files/users/${responsavel.id}/${responsavel.avatar}`
                : undefined
            }
          />
          <AvatarFallback className="text-[10px]">
            {responsavel?.name?.substring(0, 2).toUpperCase() || <User className="w-3 h-3" />}
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  )
}
