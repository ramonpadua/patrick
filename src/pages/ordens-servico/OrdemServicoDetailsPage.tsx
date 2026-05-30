import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Edit, Play, CheckCircle, Ban } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import {
  getOrdemServico,
  iniciarOrdemServico,
  concluirOrdemServico,
  updateOrdemServico,
  type OrdemServico,
} from '@/services/ordens_servico'
import { useRealtime } from '@/hooks/use-realtime'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export default function OrdemServicoDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [os, setOs] = useState<OrdemServico | null>(null)
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    if (!id) return
    try {
      const data = await getOrdemServico(id)
      setOs(data)
    } catch (error) {
      toast({ title: 'Erro', description: 'O.S. não encontrada', variant: 'destructive' })
      navigate('/ordens-servico')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  useRealtime('ordens_servico', (e) => {
    if (e.record.id === id) {
      loadData()
    }
  })

  const handleAction = async (action: 'iniciar' | 'concluir' | 'cancelar') => {
    if (!id) return
    try {
      if (action === 'iniciar') await iniciarOrdemServico(id)
      else if (action === 'concluir') await concluirOrdemServico(id)
      else if (action === 'cancelar') await updateOrdemServico(id, { status: 'cancelada' })

      toast({ title: 'Sucesso', description: `O.S. ${action} com sucesso.` })
      loadData()
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Falha ao atualizar status',
        variant: 'destructive',
      })
    }
  }

  if (loading) return <div className="p-8 text-center">Carregando...</div>
  if (!os) return null

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'planejamento':
        return (
          <Badge variant="secondary" className="text-base px-3 py-1">
            Planejamento
          </Badge>
        )
      case 'em_execucao':
        return (
          <Badge variant="default" className="bg-blue-600 hover:bg-blue-700 text-base px-3 py-1">
            Em Execução
          </Badge>
        )
      case 'concluida':
        return (
          <Badge
            variant="default"
            className="bg-emerald-600 hover:bg-emerald-700 text-base px-3 py-1"
          >
            Concluída
          </Badge>
        )
      case 'cancelada':
        return (
          <Badge variant="destructive" className="text-base px-3 py-1">
            Cancelada
          </Badge>
        )
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/ordens-servico')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{os.numero_controle}</h1>
            <p className="text-muted-foreground text-sm">
              Criada em {format(new Date(os.created), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {getStatusBadge(os.status)}

          {os.status === 'planejamento' && (
            <Button asChild variant="outline">
              <Link to={`/ordens-servico/${os.id}/editar`}>
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Link>
            </Button>
          )}

          {os.status === 'planejamento' && (
            <Button
              onClick={() => handleAction('iniciar')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Play className="w-4 h-4 mr-2" />
              Iniciar
            </Button>
          )}

          {os.status === 'em_execucao' && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Concluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar conclusão</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza que deseja marcar esta Ordem de Serviço como concluída?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Voltar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleAction('concluir')}>
                    Sim, Concluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {os.status === 'planejamento' && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Ban className="w-4 h-4 mr-2" />
                  Cancelar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancelar Ordem de Serviço</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza que deseja cancelar esta O.S.? Esta ação não poderá ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Voltar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleAction('cancelar')}
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    Sim, Cancelar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Detalhes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cliente</p>
              <p>{os.expand?.cliente_id?.nome || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Contrato</p>
              <p>
                <Link to={`/contratos/${os.contrato_id}`} className="text-blue-600 hover:underline">
                  {os.expand?.contrato_id?.numero_controle || `Contrato ${os.contrato_id}`}
                </Link>
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Serviços</p>
              <ul className="list-disc list-inside">
                {os.expand?.servicos_ids ? (
                  (Array.isArray(os.expand.servicos_ids)
                    ? os.expand.servicos_ids
                    : [os.expand.servicos_ids]
                  ).map((s: any) => <li key={s.id}>{s.nome}</li>)
                ) : (
                  <p>-</p>
                )}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Responsáveis</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {os.expand?.responsaveis_ids ? (
                  (Array.isArray(os.expand.responsaveis_ids)
                    ? os.expand.responsaveis_ids
                    : [os.expand.responsaveis_ids]
                  ).map((u: any) => (
                    <Badge key={u.id} variant="outline">
                      {u.name || u.email}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm">-</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prazos e Datas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Início Previsto</p>
                <p>
                  {os.data_inicio_previsto
                    ? format(new Date(os.data_inicio_previsto), 'dd/MM/yyyy', { locale: ptBR })
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Fim Previsto</p>
                <p>
                  {os.data_fim_previsto
                    ? format(new Date(os.data_fim_previsto), 'dd/MM/yyyy', { locale: ptBR })
                    : '-'}
                </p>
              </div>
            </div>
            <hr />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Início Real</p>
                <p>
                  {os.data_inicio_real
                    ? format(new Date(os.data_inicio_real), 'dd/MM/yyyy HH:mm', { locale: ptBR })
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Fim Real</p>
                <p>
                  {os.data_fim_real
                    ? format(new Date(os.data_fim_real), 'dd/MM/yyyy HH:mm', { locale: ptBR })
                    : '-'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
