import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getPortalDashboard } from '@/services/cliente-portal'
import { Briefcase, Clock, CheckCircle, Calendar, ArrowRight } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useRealtime } from '@/hooks/use-realtime'

export default function PortalDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      const res = await getPortalDashboard()
      setData(res)
    } catch (err) {
      console.error('Error loading dashboard', err)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  useRealtime('ordens_servico', loadData)
  useRealtime('eventos', loadData)

  if (loading) return <div>Carregando...</div>
  if (!data) return <div>Erro ao carregar dados</div>

  const { resumo, eventos, servicosAtivos } = data

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planejamento':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'em_execucao':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'concluida':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'cancelada':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const stats = [
    {
      title: 'Serviços Contratados',
      value: resumo.servicosContratados,
      icon: Briefcase,
      color: 'text-blue-500',
    },
    { title: 'Em Andamento', value: resumo.emAndamento, icon: Clock, color: 'text-yellow-500' },
    { title: 'Concluídos', value: resumo.concluidos, icon: CheckCircle, color: 'text-green-500' },
    {
      title: 'Próximos Prazos',
      value: resumo.proximosPrazos,
      icon: Calendar,
      color: 'text-purple-500',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Resumo</h2>
        <p className="text-muted-foreground">Acompanhe o status geral dos seus serviços.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-1 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Serviços Ativos</CardTitle>
              <CardDescription>Seus serviços em andamento</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/portal/servicos">Ver todos</Link>
            </Button>
          </CardHeader>
          <CardContent className="flex-1">
            {servicosAtivos && servicosAtivos.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Contrato</TableHead>
                      <TableHead>Serviço</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {servicosAtivos.map((os: any) => (
                      <TableRow
                        key={os.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => (window.location.href = `/portal/servicos/${os.id}`)}
                      >
                        <TableCell className="font-medium text-xs">{os.numero_controle}</TableCell>
                        <TableCell className="text-xs">
                          {os.expand?.servicos_ids?.[0]?.nome || '-'}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`text-[10px] ${getStatusColor(os.status)}`}
                          >
                            {os.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-muted/20 rounded-lg">
                <Briefcase className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
                <p className="text-muted-foreground text-sm">
                  Nenhum serviço em andamento no momento.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 flex flex-col">
          <CardHeader>
            <CardTitle>Próximos Eventos e Prazos</CardTitle>
            <CardDescription>Acompanhe suas agendas futuras</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {eventos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum evento agendado.</p>
            ) : (
              <div className="space-y-4">
                {eventos.map((ev: any) => (
                  <div key={ev.id} className="flex items-start space-x-4 p-3 rounded-lg border">
                    <div className="bg-primary/10 text-primary p-2 rounded-full mt-1">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium leading-none">{ev.titulo}</p>
                        <Badge variant="secondary" className="capitalize text-[10px]">
                          {ev.tipo.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs font-medium text-primary">
                        {format(new Date(ev.data_hora), "dd 'de' MMMM 'às' HH:mm", {
                          locale: ptBR,
                        })}
                      </p>
                      {ev.descricao && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                          {ev.descricao}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
