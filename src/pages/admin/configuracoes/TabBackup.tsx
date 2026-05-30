import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { fazerBackupAgora } from '@/services/admin'
import { Link } from 'react-router-dom'
import { FileDown, Database } from 'lucide-react'

export default function TabBackup() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleBackup = async () => {
    setLoading(true)
    try {
      await fazerBackupAgora()
      toast({ title: 'Backup Iniciado', description: 'O processo de backup foi agendado.' })
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" /> Backup do Banco de Dados
          </CardTitle>
          <CardDescription>
            Os backups são realizados automaticamente todos os dias às 02:00.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleBackup} disabled={loading} className="gap-2">
            <FileDown className="h-4 w-4" />
            {loading ? 'Processando...' : 'Fazer Backup Agora'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Logs do Sistema</CardTitle>
          <CardDescription>Acesse a trilha de auditoria completa.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link to="/admin/logs">Acessar Visualizador de Logs</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
