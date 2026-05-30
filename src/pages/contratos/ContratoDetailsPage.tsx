import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Edit, Printer, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import pb from '@/lib/pocketbase/client'
import { useRealtime } from '@/hooks/use-realtime'

export default function ContratoDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [contrato, setContrato] = useState<any>(null)

  const loadData = async () => {
    if (!id) return
    try {
      const record = await pb.collection('contratos').getOne(id, {
        expand: 'cliente_id,proposta_id',
      })
      setContrato(record)
    } catch (err) {
      toast({ title: 'Contrato não encontrado', variant: 'destructive' })
      navigate('/contratos')
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  useRealtime('contratos', (e) => {
    if (e.record.id === id) loadData()
  })

  const handleStatusChange = async (newStatus: string) => {
    try {
      const payload: any = { status: newStatus }
      if (newStatus === 'assinado') {
        payload.data_assinatura = new Date().toISOString()
      }
      await pb.collection('contratos').update(id!, payload)
      toast({ title: `Status alterado para ${newStatus}` })
    } catch (err) {
      toast({ title: 'Erro ao alterar status', variant: 'destructive' })
    }
  }

  if (!contrato) return <div className="p-8">Carregando...</div>

  const isRascunho = contrato.status === 'rascunho'

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/contratos')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {contrato.numero_controle || 'Contrato'}
            </h1>
            <p className="text-muted-foreground">Cliente: {contrato.expand?.cliente_id?.nome}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isRascunho && (
            <Button asChild variant="outline">
              <Link to={`/contratos/${contrato.id}/editar`}>
                <Edit className="w-4 h-4 mr-2" /> Editar
              </Link>
            </Button>
          )}
          <Button variant="outline" asChild>
            <Link to={`/contratos/${contrato.id}/imprimir`} target="_blank">
              <Printer className="w-4 h-4 mr-2" /> Gerar PDF
            </Link>
          </Button>

          {isRascunho && (
            <Button
              onClick={() => handleStatusChange('assinado')}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <CheckCircle className="w-4 h-4 mr-2" /> Marcar como Assinado
            </Button>
          )}
          {contrato.status !== 'cancelado' && (
            <Button onClick={() => handleStatusChange('cancelado')} variant="destructive">
              <XCircle className="w-4 h-4 mr-2" /> Cancelar Contrato
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Conteúdo do Contrato</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-sm sm:prose-base max-w-none border p-8 rounded-md bg-white text-black"
                dangerouslySetInnerHTML={{ __html: contrato.conteudo_contrato }}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-sm font-medium text-muted-foreground">Status</span>
                <Badge
                  className="w-full text-center block mt-1 uppercase text-sm py-1"
                  variant={isRascunho ? 'outline' : 'default'}
                >
                  {contrato.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="font-medium text-muted-foreground">Data Início</span>
                  <p>
                    {contrato.data_inicio
                      ? new Date(contrato.data_inicio).toLocaleDateString('pt-BR')
                      : '-'}
                  </p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Data Fim</span>
                  <p>
                    {contrato.data_fim
                      ? new Date(contrato.data_fim).toLocaleDateString('pt-BR')
                      : '-'}
                  </p>
                </div>
              </div>
              {contrato.data_assinatura && (
                <div className="text-sm">
                  <span className="font-medium text-muted-foreground">Assinado em</span>
                  <p>{new Date(contrato.data_assinatura).toLocaleDateString('pt-BR')}</p>
                </div>
              )}
              <div className="text-sm border-t pt-4">
                <span className="font-medium text-muted-foreground">Proposta Origem</span>
                <p>
                  <Link
                    to={`/propostas/${contrato.proposta_id}`}
                    className="text-primary hover:underline"
                  >
                    {contrato.expand?.proposta_id?.numero_controle || 'Ver Proposta'}
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
