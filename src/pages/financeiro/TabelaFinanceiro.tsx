import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Check, XCircle, Search } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function TabelaFinanceiro({
  records,
  tipo,
  onPay,
  onCancel,
}: {
  records: any[]
  tipo: 'receita' | 'despesa'
  onPay: (id: string) => void
  onCancel: (id: string) => void
}) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('todos')

  const filtered = useMemo(() => {
    return records
      .filter((r) => r.tipo === tipo)
      .filter((r) => statusFilter === 'todos' || r.status === statusFilter)
      .filter(
        (r) =>
          r.descricao.toLowerCase().includes(search.toLowerCase()) ||
          r.expand?.cliente_id?.nome?.toLowerCase().includes(search.toLowerCase()) ||
          r.categoria?.toLowerCase().includes(search.toLowerCase()),
      )
  }, [records, tipo, search, statusFilter])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pago':
        return <Badge className="bg-emerald-500">Pago</Badge>
      case 'pendente':
        return (
          <Badge variant="outline" className="text-amber-600 border-amber-600">
            Pendente
          </Badge>
        )
      case 'atrasado':
        return <Badge variant="destructive">Atrasado</Badge>
      case 'cancelado':
        return <Badge variant="secondary">Cancelado</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4 items-center">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por descrição, categoria ou cliente..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os Status</SelectItem>
            <SelectItem value="pendente">Pendente</SelectItem>
            <SelectItem value="pago">Pago</SelectItem>
            <SelectItem value="atrasado">Atrasado</SelectItem>
            <SelectItem value="cancelado">Cancelado</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  Nenhum lançamento encontrado.
                </TableCell>
              </TableRow>
            )}
            {filtered.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.descricao}</TableCell>
                <TableCell>{r.expand?.cliente_id?.nome || '-'}</TableCell>
                <TableCell>{format(parseISO(r.data_vencimento), 'dd/MM/yyyy')}</TableCell>
                <TableCell>R$ {r.valor.toFixed(2)}</TableCell>
                <TableCell>{getStatusBadge(r.status)}</TableCell>
                <TableCell className="text-right space-x-2">
                  {(r.status === 'pendente' || r.status === 'atrasado') && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPay(r.id)}
                        className="text-emerald-600 hover:text-emerald-700"
                      >
                        <Check className="w-4 h-4 mr-1" /> Baixar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCancel(r.id)}
                        className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                      >
                        <XCircle className="w-4 h-4 mr-1" /> Cancelar
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
