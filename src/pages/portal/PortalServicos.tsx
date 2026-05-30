import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPortalServicos } from '@/services/cliente-portal'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowRight } from 'lucide-react'
import { useRealtime } from '@/hooks/use-realtime'

export default function PortalServicos() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      const res = await getPortalServicos(1)
      setItems(res.items)
    } catch (err) {
      console.error('Error loading services', err)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  useRealtime('ordens_servico', loadData)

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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Meus Serviços</h2>
        <p className="text-muted-foreground">
          Acompanhe o andamento de todos os serviços contratados.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número Contrato</TableHead>
                <TableHead>Tipo Serviço</TableHead>
                <TableHead>Data Início</TableHead>
                <TableHead>Data Fim</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhum serviço encontrado.
                  </TableCell>
                </TableRow>
              )}
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.numero_controle}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {item.expand?.servicos_ids?.map((s: any) => (
                        <Badge key={s.id} variant="outline" className="font-normal">
                          {s.nome}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    {item.data_inicio_previsto
                      ? format(new Date(item.data_inicio_previsto), 'dd/MM/yyyy', { locale: ptBR })
                      : '-'}
                  </TableCell>
                  <TableCell>
                    {item.data_fim_previsto
                      ? format(new Date(item.data_fim_previsto), 'dd/MM/yyyy', { locale: ptBR })
                      : '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={getStatusColor(item.status)}>
                      {item.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/portal/servicos/${item.id}`}>
                        Detalhes <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
