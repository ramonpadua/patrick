import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { format } from 'date-fns'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Download, Search } from 'lucide-react'

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchLogs()
  }, [])

  const fetchLogs = (q = '') => {
    let filter = ''
    if (q) filter = `event_name ~ "${q}" || collection_name ~ "${q}"`
    pb.collection('audit_logs')
      .getList(1, 100, { sort: '-created', expand: 'user_id', filter })
      .then((res) => setLogs(res.items))
      .catch(console.error)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchLogs(search)
  }

  const exportCSV = () => {
    const csvRows = [
      ['Data', 'Evento', 'Usuario', 'Colecao', 'ID'],
      ...logs.map((l) => [
        format(new Date(l.created), 'dd/MM/yyyy HH:mm:ss'),
        l.event_name,
        l.expand?.user_id?.nome || l.expand?.user_id?.email || 'Sistema',
        l.collection_name,
        l.resource_id,
      ]),
    ]
    const csvContent = csvRows.map((e) => e.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'audit_logs.csv'
    a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Logs de Sistema</h1>
        <Button variant="outline" onClick={exportCSV} className="gap-2">
          <Download className="h-4 w-4" /> Exportar
        </Button>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por evento ou coleção..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          Buscar
        </Button>
      </form>

      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data/Hora</TableHead>
              <TableHead>Evento</TableHead>
              <TableHead>Usuário</TableHead>
              <TableHead>Coleção</TableHead>
              <TableHead>ID Recurso</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{format(new Date(log.created), 'dd/MM/yyyy HH:mm:ss')}</TableCell>
                <TableCell className="font-mono text-xs bg-slate-50">{log.event_name}</TableCell>
                <TableCell>
                  {log.expand?.user_id?.nome || log.expand?.user_id?.email || 'Sistema'}
                </TableCell>
                <TableCell>{log.collection_name}</TableCell>
                <TableCell className="font-mono text-xs">{log.resource_id}</TableCell>
              </TableRow>
            ))}
            {logs.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  Nenhum log encontrado
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
