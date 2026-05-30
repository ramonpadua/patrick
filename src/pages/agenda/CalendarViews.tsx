import {
  format,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isSameMonth,
  isToday,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { Evento } from '@/services/eventos'

const eventColors: Record<string, string> = {
  financeiro: 'bg-green-100 text-green-800 border-green-200',
  projeto: 'bg-blue-100 text-blue-800 border-blue-200',
  administrativo: 'bg-red-100 text-red-800 border-red-200',
  crm_atendimento: 'bg-purple-100 text-purple-800 border-purple-200',
  default: 'bg-gray-100 text-gray-800 border-gray-200',
}

const getEventColor = (ev: Evento) => {
  return eventColors[ev.vinculado_a || ''] || eventColors.default
}

interface ViewProps {
  currentDate: Date
  events: Evento[]
  onDateClick: (date: Date) => void
  onEventClick: (evento: Evento) => void
}

export function MonthView({ currentDate, events, onDateClick, onEventClick }: ViewProps) {
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(currentDate)),
    end: endOfWeek(endOfMonth(currentDate)),
  })

  return (
    <div className="grid grid-cols-7 border-t border-l rounded-md overflow-hidden bg-background">
      {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
        <div
          key={day}
          className="p-2 text-center text-sm font-semibold border-b border-r bg-muted/40"
        >
          {day}
        </div>
      ))}
      {days.map((day, i) => {
        const dayStr = format(day, 'yyyy-MM-dd')
        const dayEvents = events
          .filter((e) => e.data_hora.startsWith(dayStr))
          .sort((a, b) => a.data_hora.localeCompare(b.data_hora))
        return (
          <div
            key={i}
            onClick={() => onDateClick(day)}
            className={cn(
              'min-h-[120px] p-2 border-b border-r cursor-pointer hover:bg-muted/30 transition-colors',
              !isSameMonth(day, currentDate) && 'text-muted-foreground opacity-40',
              isToday(day) && 'bg-primary/5',
            )}
          >
            <div className="flex justify-between items-center mb-1.5">
              <span
                className={cn(
                  'text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full',
                  isToday(day) && 'bg-primary text-primary-foreground',
                )}
              >
                {format(day, 'd')}
              </span>
            </div>
            <div className="space-y-1">
              {dayEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={(e) => {
                    e.stopPropagation()
                    onEventClick(ev)
                  }}
                  className={cn(
                    'text-xs px-1.5 py-0.5 rounded border truncate cursor-pointer hover:opacity-80 transition-opacity',
                    getEventColor(ev),
                  )}
                  title={ev.titulo}
                >
                  {format(new Date(ev.data_hora), 'HH:mm')} {ev.titulo}
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function WeekView({ currentDate, events, onDateClick, onEventClick }: ViewProps) {
  const days = eachDayOfInterval({ start: startOfWeek(currentDate), end: endOfWeek(currentDate) })
  const hours = Array.from({ length: 24 }, (_, i) => i)

  return (
    <div className="flex flex-col h-[600px] overflow-y-auto border rounded-md bg-background">
      <div className="flex sticky top-0 z-10 bg-background border-b shadow-sm">
        <div className="w-16 border-r flex-shrink-0 bg-muted/20"></div>
        {days.map((day) => (
          <div
            key={day.toISOString()}
            className={cn(
              'flex-1 p-2 text-center border-r font-medium text-sm',
              isToday(day) && 'bg-primary/5',
            )}
          >
            {format(day, 'EEE', { locale: ptBR })} <br />
            <span className={cn('text-lg', isToday(day) && 'text-primary font-bold')}>
              {format(day, 'd')}
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-1">
        <div className="w-16 border-r flex-shrink-0 bg-muted/10">
          {hours.map((hour) => (
            <div
              key={hour}
              className="h-16 border-b text-xs text-muted-foreground text-right pr-2 pt-1"
            >
              {hour.toString().padStart(2, '0')}:00
            </div>
          ))}
        </div>
        <div className="flex-1 flex relative">
          {days.map((day) => (
            <div
              key={day.toISOString()}
              className="flex-1 border-r relative group"
              onClick={() => onDateClick(day)}
            >
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="h-16 border-b border-border/50 group-hover:bg-muted/10 transition-colors"
                ></div>
              ))}
              {events
                .filter((e) => e.data_hora.startsWith(format(day, 'yyyy-MM-dd')))
                .map((ev) => {
                  const date = new Date(ev.data_hora)
                  const top = date.getHours() * 64 + (date.getMinutes() * 64) / 60
                  const height = Math.max((ev.duracao_minutos / 60) * 64, 24)
                  return (
                    <div
                      key={ev.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        onEventClick(ev)
                      }}
                      className={cn(
                        'absolute left-1 right-1 rounded border text-xs p-1.5 overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-shadow z-10',
                        getEventColor(ev),
                      )}
                      style={{ top: `${top}px`, height: `${height}px` }}
                    >
                      <div className="font-semibold truncate">{ev.titulo}</div>
                      <div className="opacity-80">{format(date, 'HH:mm')}</div>
                    </div>
                  )
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function DayView({ currentDate, events, onDateClick, onEventClick }: ViewProps) {
  const hours = Array.from({ length: 24 }, (_, i) => i)
  const dayStr = format(currentDate, 'yyyy-MM-dd')
  const dayEvents = events.filter((e) => e.data_hora.startsWith(dayStr))

  return (
    <div className="flex flex-col h-[600px] overflow-y-auto border rounded-md bg-background">
      <div className="flex sticky top-0 z-10 bg-background border-b shadow-sm">
        <div className="w-16 border-r flex-shrink-0 bg-muted/20"></div>
        <div className="flex-1 p-2 text-center font-medium text-sm bg-primary/5">
          {format(currentDate, 'EEEE', { locale: ptBR })} <br />
          <span className="text-lg text-primary font-bold">{format(currentDate, 'd')}</span>
        </div>
      </div>
      <div className="flex flex-1">
        <div className="w-16 border-r flex-shrink-0 bg-muted/10">
          {hours.map((hour) => (
            <div
              key={hour}
              className="h-16 border-b text-xs text-muted-foreground text-right pr-2 pt-1"
            >
              {hour.toString().padStart(2, '0')}:00
            </div>
          ))}
        </div>
        <div className="flex-1 relative group" onClick={() => onDateClick(currentDate)}>
          {hours.map((hour) => (
            <div
              key={hour}
              className="h-16 border-b border-border/50 group-hover:bg-muted/10 transition-colors"
            ></div>
          ))}
          {dayEvents.map((ev) => {
            const date = new Date(ev.data_hora)
            const top = date.getHours() * 64 + (date.getMinutes() * 64) / 60
            const height = Math.max((ev.duracao_minutos / 60) * 64, 24)
            return (
              <div
                key={ev.id}
                onClick={(e) => {
                  e.stopPropagation()
                  onEventClick(ev)
                }}
                className={cn(
                  'absolute left-2 right-2 rounded border text-sm p-2 overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-shadow z-10',
                  getEventColor(ev),
                )}
                style={{ top: `${top}px`, height: `${height}px` }}
              >
                <div className="font-semibold">{ev.titulo}</div>
                <div className="opacity-80 mt-0.5">
                  {format(date, 'HH:mm')} - {ev.descricao || ev.tipo}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
