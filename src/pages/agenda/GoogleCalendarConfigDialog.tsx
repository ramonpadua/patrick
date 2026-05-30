import { useState, useEffect } from 'react'
import { Calendar, RefreshCw } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  getIntegracoes,
  updateIntegracao,
  testarGoogle,
  IntegracaoConfig,
} from '@/services/integracoes'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function GoogleCalendarConfigDialog({ open, onOpenChange }: Props) {
  const [config, setConfig] = useState<IntegracaoConfig | null>(null)
  const [loading, setLoading] = useState(false)
  const [testing, setTesting] = useState(false)

  const [authEmail, setAuthEmail] = useState('')

  const loadConfig = async () => {
    try {
      const items = await getIntegracoes()
      const gcal = items.find((i) => i.tipo === 'google_calendar')
      if (gcal) {
        setConfig(gcal)
      }
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    if (open) loadConfig()
  }, [open])

  const handleSave = async () => {
    if (!config) return
    setLoading(true)
    try {
      await updateIntegracao(config.id, {
        status: authEmail ? 'ativo' : config.status,
      })
      toast.success('Configuração salva com sucesso')
      loadConfig()
    } catch (err) {
      toast.error('Erro ao salvar configuração')
    } finally {
      setLoading(false)
    }
  }

  const handleTest = async () => {
    setTesting(true)
    try {
      await testarGoogle()
      toast.success('Integração com Google Calendar testada com sucesso!')
      loadConfig()
    } catch (err) {
      toast.error('Falha ao testar integração')
    } finally {
      setTesting(false)
    }
  }

  if (!config) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            Sincronização Google Calendar
          </DialogTitle>
          <DialogDescription>
            Configure a sincronização automática da sua agenda com o Google Calendar.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center justify-between p-3 border rounded-md">
            <div>
              <p className="font-medium text-sm">Status da Integração</p>
              <p className="text-xs text-muted-foreground mt-1">
                {config.ultimo_teste
                  ? `Último teste: ${new Date(config.ultimo_teste).toLocaleString()}`
                  : 'Nunca testado'}
              </p>
            </div>
            <Badge
              variant={
                config.status === 'ativo'
                  ? 'default'
                  : config.status === 'erro'
                    ? 'destructive'
                    : 'secondary'
              }
            >
              {config.status}
            </Badge>
          </div>

          {config.status === 'erro' && config.erro_mensagem && (
            <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-md text-sm">
              <span className="font-semibold">Erro: </span>
              {config.erro_mensagem}
            </div>
          )}

          <div className="space-y-2">
            <Label>Conta Google Autorizada</Label>
            <div className="flex gap-2">
              <Input
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="usuario@gmail.com"
              />
              <Button onClick={handleSave} disabled={loading}>
                Salvar
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Insira o e-mail da conta Google que receberá os eventos. (Simulação de integração)
            </p>
          </div>
        </div>

        <div className="flex justify-between mt-4">
          <Button
            variant="outline"
            onClick={handleTest}
            disabled={testing || config.status === 'inativo'}
          >
            {testing ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Testar Sincronização
          </Button>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
