import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { createAgendamento } from '@/services/relatorios'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'
import { Mail } from 'lucide-react'

export function AgendarRelatorioDialog() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const { user } = useAuth()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const proximoEnvio = new Date()
    proximoEnvio.setDate(proximoEnvio.getDate() + 1) // default next day

    try {
      await createAgendamento({
        tipo_relatorio: formData.get('tipo'),
        frequencia: formData.get('frequencia'),
        email_destinatario: formData.get('email'),
        created_by: user?.id,
        proximo_envio: proximoEnvio.toISOString(),
      })
      toast({ title: 'Relatório agendado com sucesso!' })
      setOpen(false)
    } catch (err) {
      toast({ title: 'Erro ao agendar', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Mail className="w-4 h-4 mr-2" />
          Agendar Envio
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Agendar Relatório</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Tipo de Relatório</Label>
            <Select name="tipo" defaultValue="vendas" required>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vendas">Vendas</SelectItem>
                <SelectItem value="servicos">Serviços</SelectItem>
                <SelectItem value="conversao">Conversão</SelectItem>
                <SelectItem value="financeiro">Financeiro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Frequência</Label>
            <Select name="frequencia" defaultValue="semanal" required>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="diaria">Diária</SelectItem>
                <SelectItem value="semanal">Semanal</SelectItem>
                <SelectItem value="mensal">Mensal</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>E-mail do Destinatário</Label>
            <Input name="email" type="email" defaultValue={user?.email} required />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            Confirmar Agendamento
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
