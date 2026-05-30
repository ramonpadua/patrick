import { useEffect, useState } from 'react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { Loader2, MessageCircle, Calendar, MapPin, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getIntegracoes,
  updateIntegracao,
  testarWhatsApp,
  testarGoogle,
  testarCEP,
  IntegracaoConfig,
} from '@/services/integracoes'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function TabIntegracoes() {
  const { toast } = useToast()
  const [integracoes, setIntegracoes] = useState<IntegracaoConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [testing, setTesting] = useState<string | null>(null)

  const loadData = async () => {
    try {
      const data = await getIntegracoes()
      setIntegracoes(data)
    } catch (err) {
      toast({ title: 'Erro ao carregar integrações', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleUpdate = async (
    id: string,
    currentData: IntegracaoConfig,
    updates: Partial<IntegracaoConfig>,
  ) => {
    try {
      setSaving(id)
      const payload = { ...currentData, ...updates }
      await updateIntegracao(id, payload)
      toast({ title: 'Configurações salvas com sucesso!' })
      await loadData()
    } catch (err: any) {
      toast({
        title: 'Erro ao salvar configuração',
        description: err?.message || 'Ocorreu um erro.',
        variant: 'destructive',
      })
    } finally {
      setSaving(null)
    }
  }

  const handleTestWhatsApp = async (id: string) => {
    const telefone = window.prompt('Digite um número de telefone para testar (ex: 5511999999999):')
    if (!telefone) return
    try {
      setTesting(id)
      await testarWhatsApp(telefone)
      toast({ title: 'Teste enviado com sucesso!' })
      await loadData()
    } catch (err: any) {
      toast({
        title: 'Erro ao testar WhatsApp',
        description: err?.response?.data?.message || err?.message || 'Falha no teste',
        variant: 'destructive',
      })
      await loadData()
    } finally {
      setTesting(null)
    }
  }

  const handleTestGoogle = async (id: string) => {
    try {
      setTesting(id)
      await testarGoogle()
      toast({ title: 'Google Calendar testado com sucesso!' })
      await loadData()
    } catch (err: any) {
      toast({
        title: 'Erro ao testar Google Calendar',
        description: err?.message || 'Falha no teste',
        variant: 'destructive',
      })
      await loadData()
    } finally {
      setTesting(null)
    }
  }

  const handleTestCEP = async (id: string) => {
    try {
      setTesting(id)
      await testarCEP()
      toast({ title: 'API de CEP respondendo perfeitamente!' })
      await loadData()
    } catch (err: any) {
      toast({
        title: 'Erro ao conectar com API de CEP',
        description: err?.message || 'Falha no teste',
        variant: 'destructive',
      })
      await loadData()
    } finally {
      setTesting(null)
    }
  }

  const renderStatus = (status: string) => {
    const map: Record<string, string> = {
      ativo: 'default',
      inativo: 'secondary',
      erro: 'destructive',
    }
    return (
      <Badge variant={(map[status] as any) || 'secondary'} className="uppercase">
        {status}
      </Badge>
    )
  }

  const renderDate = (dateStr: string) =>
    dateStr ? format(new Date(dateStr), 'dd/MM/yyyy HH:mm', { locale: ptBR }) : 'Nunca testado'

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    )
  }

  const wpp = integracoes.find((i) => i.tipo === 'whatsapp')
  const gcal = integracoes.find((i) => i.tipo === 'google_calendar')
  const cep = integracoes.find((i) => i.tipo === 'cep_api')

  const updateLocalState = (id: string, field: keyof IntegracaoConfig, value: string) => {
    setIntegracoes((prev) => prev.map((i) => (i.id === id ? { ...i, [field]: value } : i)))
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight mb-1">Gerenciamento de Integrações</h2>
        <p className="text-muted-foreground text-sm">
          Configure, monitore e teste as conexões do sistema com serviços externos.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {wpp && (
          <Card className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-green-500" />
                  <CardTitle className="text-lg">WhatsApp Business</CardTitle>
                </div>
                {renderStatus(wpp.status)}
              </div>
              <CardDescription>Envie notificações automatizadas via WhatsApp.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
              {wpp.status === 'erro' && wpp.erro_mensagem && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Erro na Integração</AlertTitle>
                  <AlertDescription>{wpp.erro_mensagem}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label>API Key (Phone Number ID)</Label>
                <Input
                  value={wpp.api_key || ''}
                  onChange={(e) => updateLocalState(wpp.id, 'api_key', e.target.value)}
                  placeholder="Ex: 1234567890"
                />
              </div>
              <div className="space-y-2">
                <Label>Webhook URL</Label>
                <Input
                  value={wpp.webhook_url || ''}
                  onChange={(e) => updateLocalState(wpp.id, 'webhook_url', e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="text-sm text-muted-foreground mt-4">
                Último teste: {renderDate(wpp.ultimo_teste)}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t p-4 pb-0 mt-auto">
              <Button
                variant="outline"
                onClick={() => handleTestWhatsApp(wpp.id)}
                disabled={testing === wpp.id}
              >
                {testing === wpp.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Testar Conexão
              </Button>
              <Button
                onClick={() =>
                  handleUpdate(wpp.id, wpp, { api_key: wpp.api_key, webhook_url: wpp.webhook_url })
                }
                disabled={saving === wpp.id}
              >
                {saving === wpp.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </CardFooter>
          </Card>
        )}

        {gcal && (
          <Card className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  <CardTitle className="text-lg">Google Calendar</CardTitle>
                </div>
                {renderStatus(gcal.status)}
              </div>
              <CardDescription>
                Sincronize os eventos do sistema com a agenda do Google.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
              {gcal.status === 'erro' && gcal.erro_mensagem && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Erro na Integração</AlertTitle>
                  <AlertDescription>{gcal.erro_mensagem}</AlertDescription>
                </Alert>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input
                    value={gcal.api_key || ''}
                    onChange={(e) => updateLocalState(gcal.id, 'api_key', e.target.value)}
                    type="password"
                  />
                </div>
                <div className="space-y-2">
                  <Label>API Secret</Label>
                  <Input
                    value={gcal.api_secret || ''}
                    onChange={(e) => updateLocalState(gcal.id, 'api_secret', e.target.value)}
                    type="password"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Access Token</Label>
                  <Input
                    value={gcal.access_token || ''}
                    onChange={(e) => updateLocalState(gcal.id, 'access_token', e.target.value)}
                    type="password"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Refresh Token</Label>
                  <Input
                    value={gcal.refresh_token || ''}
                    onChange={(e) => updateLocalState(gcal.id, 'refresh_token', e.target.value)}
                    type="password"
                  />
                </div>
              </div>
              <div className="text-sm text-muted-foreground mt-4">
                Último teste: {renderDate(gcal.ultimo_teste)}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t p-4 pb-0 mt-auto">
              <Button
                variant="outline"
                onClick={() => handleTestGoogle(gcal.id)}
                disabled={testing === gcal.id}
              >
                {testing === gcal.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Testar Conexão
              </Button>
              <Button
                variant="default"
                onClick={() =>
                  handleUpdate(gcal.id, gcal, {
                    api_key: gcal.api_key,
                    api_secret: gcal.api_secret,
                    access_token: gcal.access_token,
                    refresh_token: gcal.refresh_token,
                  })
                }
                disabled={saving === gcal.id}
              >
                {saving === gcal.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </CardFooter>
          </Card>
        )}

        {cep && (
          <Card className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-orange-500" />
                  <CardTitle className="text-lg">API de CEP</CardTitle>
                </div>
                {renderStatus(cep.status)}
              </div>
              <CardDescription>Preenchimento automático de endereços.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
              {cep.status === 'erro' && cep.erro_mensagem && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Erro na Integração</AlertTitle>
                  <AlertDescription>{cep.erro_mensagem}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label>Provedor de CEP</Label>
                <Select
                  value={cep.webhook_url || 'viacep'}
                  onValueChange={(val) => updateLocalState(cep.id, 'webhook_url', val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o provedor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viacep">ViaCEP</SelectItem>
                    <SelectItem value="apicep">APICEP</SelectItem>
                    <SelectItem value="correios">Correios API</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>API Key (Se aplicável)</Label>
                <Input
                  value={cep.api_key || ''}
                  onChange={(e) => updateLocalState(cep.id, 'api_key', e.target.value)}
                  placeholder="Deixe em branco para ViaCEP"
                />
              </div>
              <div className="text-sm text-muted-foreground mt-4">
                Último teste: {renderDate(cep.ultimo_teste)}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t p-4 pb-0 mt-auto">
              <Button
                variant="outline"
                onClick={() => handleTestCEP(cep.id)}
                disabled={testing === cep.id}
              >
                {testing === cep.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Testar Conexão
              </Button>
              <Button
                onClick={() =>
                  handleUpdate(cep.id, cep, { api_key: cep.api_key, webhook_url: cep.webhook_url })
                }
                disabled={saving === cep.id}
              >
                {saving === cep.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  )
}
