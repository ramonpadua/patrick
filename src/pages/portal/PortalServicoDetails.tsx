import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getPortalServicoDetails } from '@/services/cliente-portal'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeft, Download, FileText, User, Phone, Mail } from 'lucide-react'
import pb from '@/lib/pocketbase/client'
import { useRealtime } from '@/hooks/use-realtime'

export default function PortalServicoDetails() {
  const { id } = useParams<{ id: string }>()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      const res = await getPortalServicoDetails(id!)
      setData(res)
    } catch (err) {
      console.error('Error loading service details', err)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [id])

  useRealtime('ordens_servico', loadData)
  useRealtime('projetos_crm', loadData)

  if (loading)
    return <div className="p-8 text-center text-muted-foreground">Carregando detalhes...</div>
  if (!data)
    return <div className="p-8 text-center text-muted-foreground">Serviço não encontrado</div>

  const { ordem_servico: os, documentos } = data

  const getProgress = (status: string) => {
    switch (status) {
      case 'planejamento':
        return 25
      case 'em_execucao':
        return 60
      case 'concluida':
        return 100
      default:
        return 0
    }
  }

  const progress = getProgress(os.status)

  const handleDownload = async (doc: any) => {
    const url = `${pb.baseUrl}/backend/v1/cliente-portal/documentos/${doc.collection}/${doc.id}/${doc.nome}/download`
    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${pb.authStore.token}` },
      })
      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = downloadUrl
      a.download = doc.nome
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch (error) {
      console.error('Download failed', error)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="icon" asChild>
            <Link to="/portal/servicos">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">OS {os.numero_controle}</h2>
            <p className="text-muted-foreground">Detalhes e acompanhamento do serviço</p>
          </div>
        </div>
        <Badge variant="outline" className="text-lg py-1 px-4 capitalize">
          {os.status.replace('_', ' ')}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Progresso do Serviço</CardTitle>
          <CardDescription>{progress}% Concluído</CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="h-4" />
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Documentos do Projeto</CardTitle>
            <CardDescription>Visualize e baixe os documentos gerados para você.</CardDescription>
          </CardHeader>
          <CardContent>
            {documentos.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8 bg-muted/20 rounded-lg">
                Nenhum documento anexado ainda.
              </p>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Data de Upload</TableHead>
                      <TableHead className="text-right">Ação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documentos.map((doc: any, i: number) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4 text-muted-foreground" />
                            <span className="truncate max-w-[200px]" title={doc.nome}>
                              {doc.nome}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{doc.tipo}</TableCell>
                        <TableCell>
                          {doc.data_upload ? format(new Date(doc.data_upload), 'dd/MM/yyyy') : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => handleDownload(doc)}>
                            <Download className="w-4 h-4 mr-2" /> Baixar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Prazos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell className="text-muted-foreground font-medium">
                        Início Previsto
                      </TableCell>
                      <TableCell className="text-right">
                        {os.data_inicio_previsto
                          ? format(new Date(os.data_inicio_previsto), 'dd/MM/yyyy')
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-muted-foreground font-medium">
                        Conclusão Prevista
                      </TableCell>
                      <TableCell className="text-right">
                        {os.data_fim_previsto
                          ? format(new Date(os.data_fim_previsto), 'dd/MM/yyyy')
                          : '-'}
                      </TableCell>
                    </TableRow>
                    {os.data_inicio_real && (
                      <TableRow>
                        <TableCell className="text-muted-foreground font-medium">
                          Início Real
                        </TableCell>
                        <TableCell className="text-right">
                          {format(new Date(os.data_inicio_real), 'dd/MM/yyyy')}
                        </TableCell>
                      </TableRow>
                    )}
                    {os.data_fim_real && (
                      <TableRow>
                        <TableCell className="text-muted-foreground font-medium">
                          Conclusão Real
                        </TableCell>
                        <TableCell className="text-right">
                          {format(new Date(os.data_fim_real), 'dd/MM/yyyy')}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {os.expand?.responsaveis_ids && os.expand.responsaveis_ids.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Equipe Responsável</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {os.expand.responsaveis_ids.map((resp: any) => (
                  <div key={resp.id} className="flex items-start space-x-3">
                    <div className="bg-primary/10 p-2 rounded-full">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{resp.name || 'Profissional'}</p>
                      <div className="space-y-1 mt-1">
                        <p className="text-xs text-muted-foreground flex items-center">
                          <Mail className="w-3 h-3 mr-1" /> {resp.email}
                        </p>
                        {resp.telefone && (
                          <p className="text-xs text-muted-foreground flex items-center">
                            <Phone className="w-3 h-3 mr-1" /> {resp.telefone}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
