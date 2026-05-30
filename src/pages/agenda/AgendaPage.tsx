import { useState, useEffect } from 'react'
import { addMonths, subMonths, addWeeks, subWeeks, addDays, subDays, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MonthView, WeekView, DayView } from './CalendarViews'
import { getEventos, Evento } from '@/services/eventos'
import { useRealtime } from '@/hooks/use-realtime'
import { EventoFormDialog } from './EventoFormDialog'
import { EventoDetailsDialog } from './EventoDetailsDialog'
import { GoogleCalendarConfigDialog } from './GoogleCalendarConfigDialog'
import { toast } from 'sonner'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Label } from '@/components/ui/label'
import { useMemo } from 'react'

export default function AgendaPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<'month' | 'week' | 'day'>('month')
  const [events, setEvents] = useState<Evento[]>([])

  const [formOpen, setFormOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedEvent, setSelectedEvent] = useState<Evento | null>(null)

  const [filterVinculo, setFilterVinculo] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [gcalOpen, setGcalOpen] = useState(false)

  const loadEvents = async () => {
    try {
      const start = subMonths(currentDate, 6)
      const end = addMonths(currentDate, 6)
      const data = await getEventos(start, end)
      setEvents(data)
    } catch (err) {
      toast.error('Erro ao carregar eventos')
    }
  }

  useEffect(() => {
    loadEvents()
  }, [currentDate])

  useRealtime('eventos', () => {
    loadEvents()
  })

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (filterVinculo !== 'all' && e.vinculado_a !== filterVinculo) return false
      if (filterStatus !== 'all' && e.status !== filterStatus) return false
      return true
    })
  }, [events, filterVinculo, filterStatus])

  const handlePrev = () => {
    if (view === 'month') setCurrentDate(subMonths(currentDate, 1))
    if (view === 'week') setCurrentDate(subWeeks(currentDate, 1))
    if (view === 'day') setCurrentDate(subDays(currentDate, 1))
  }

  const handleNext = () => {
    if (view === 'month') setCurrentDate(addMonths(currentDate, 1))
    if (view === 'week') setCurrentDate(addWeeks(currentDate, 1))
    if (view === 'day') setCurrentDate(addDays(currentDate, 1))
  }

  const handleToday = () => setCurrentDate(new Date())

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
    setSelectedEvent(null)
    setFormOpen(true)
  }

  const handleEventClick = (evento: Evento) => {
    setSelectedEvent(evento)
    setDetailsOpen(true)
  }

  const displayDate = () => {
    if (view === 'month') return format(currentDate, 'MMMM yyyy', { locale: ptBR })
    if (view === 'week') return `Semana de ${format(currentDate, 'dd/MM/yyyy')}`
    return format(currentDate, 'dd MMMM yyyy', { locale: ptBR })
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in zoom-in-95 duration-200">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agenda</h1>
          <p className="text-muted-foreground capitalize">{displayDate()}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="h-9">
                <Filter className="w-4 h-4 mr-2" /> Filtros
                {(filterVinculo !== 'all' || filterStatus !== 'all') && (
                  <span className="ml-1 w-2 h-2 rounded-full bg-primary" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Vinculado a</Label>
                  <Select value={filterVinculo} onValueChange={setFilterVinculo}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="crm_atendimento">Propostas (CRM)</SelectItem>
                      <SelectItem value="projeto">Projetos</SelectItem>
                      <SelectItem value="administrativo">Contratos</SelectItem>
                      <SelectItem value="financeiro">Financeiro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="agendado">Agendado</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                      <SelectItem value="cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="ghost"
                  className="w-full text-xs"
                  onClick={() => {
                    setFilterVinculo('all')
                    setFilterStatus('all')
                  }}
                >
                  Limpar Filtros
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <div className="hidden sm:block border-r h-6 mx-1"></div>

          <Button variant="outline" size="sm" onClick={handleToday} className="h-9">
            Hoje
          </Button>
          <div className="flex items-center gap-1 border rounded-md h-9">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handlePrev}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleNext}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Select value={view} onValueChange={(v: any) => setView(v)}>
            <SelectTrigger className="w-[120px] h-9">
              <CalendarIcon className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Mês</SelectItem>
              <SelectItem value="week">Semana</SelectItem>
              <SelectItem value="day">Dia</SelectItem>
            </SelectContent>
          </Select>
          <div className="hidden sm:block border-r h-6 mx-1"></div>
          <Button
            variant="outline"
            onClick={() => setGcalOpen(true)}
            className="h-9 border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <CalendarIcon className="w-4 h-4 mr-2 text-blue-600" />
            Sincronização Google
          </Button>
          <Button onClick={() => handleDateClick(new Date())} className="h-9">
            <Plus className="w-4 h-4 mr-2" />
            Novo Evento
          </Button>
        </div>
      </div>

      <div className="bg-card shadow-sm rounded-lg border">
        {view === 'month' && (
          <MonthView
            currentDate={currentDate}
            events={filteredEvents}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
          />
        )}
        {view === 'week' && (
          <WeekView
            currentDate={currentDate}
            events={filteredEvents}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
          />
        )}
        {view === 'day' && (
          <DayView
            currentDate={currentDate}
            events={filteredEvents}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
          />
        )}
      </div>

      <EventoFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initialDate={selectedDate}
        eventoToEdit={selectedEvent}
        onSuccess={() => {
          setFormOpen(false)
          loadEvents()
        }}
      />

      {selectedEvent && (
        <EventoDetailsDialog
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          evento={selectedEvent}
          onEdit={() => {
            setDetailsOpen(false)
            setFormOpen(true)
          }}
          onSuccess={() => {
            setDetailsOpen(false)
            loadEvents()
          }}
        />
      )}

      <GoogleCalendarConfigDialog open={gcalOpen} onOpenChange={setGcalOpen} />
    </div>
  )
}
