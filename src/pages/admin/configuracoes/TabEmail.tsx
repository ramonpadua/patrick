import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { testarEmailSMTP } from '@/services/admin'

export default function TabEmail() {
  const { toast } = useToast()
  const [configs, setConfigs] = useState<Record<string, { id?: string; valor: string }>>({})
  const [loading, setLoading] = useState(false)
  const [testing, setTesting] = useState(false)

  const keys = ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'smtp_from']

  useEffect(() => {
    pb.collection('configuracao_sistema')
      .getFullList()
      .then((res) => {
        const map: any = {}
        res.forEach((r) => {
          map[r.chave] = { id: r.id, valor: r.valor }
        })
        keys.forEach((k) => {
          if (!map[k]) map[k] = { valor: '' }
        })
        setConfigs(map)
      })
      .catch(console.error)
  }, [])

  const handleChange = (key: string, value: string) => {
    setConfigs((prev) => ({ ...prev, [key]: { ...prev[key], valor: value } }))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const promises = keys.map(async (chave) => {
        const data = configs[chave]
        if (data?.id)
          return pb.collection('configuracao_sistema').update(data.id, { valor: data.valor })
        else
          return pb
            .collection('configuracao_sistema')
            .create({ chave, valor: data?.valor || '', tipo: 'string', categoria: 'email' })
      })
      await Promise.all(promises)
      toast({ title: 'Configurações de Email salvas' })
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleTest = async () => {
    setTesting(true)
    try {
      const payload = {
        smtp_host: configs.smtp_host?.valor,
        smtp_port: configs.smtp_port?.valor,
      }
      await testarEmailSMTP(payload)
      toast({
        title: 'Sucesso',
        description: 'Conexão com servidor SMTP estabelecida com sucesso.',
      })
    } catch (err: any) {
      toast({
        title: 'Erro de Conexão',
        description: err.message || 'Falha ao conectar.',
        variant: 'destructive',
      })
    } finally {
      setTesting(false)
    }
  }

  if (!Object.keys(configs).length) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuração de Email (SMTP)</CardTitle>
        <CardDescription>Configure o servidor para envio de emails do sistema.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Host SMTP</Label>
              <Input
                value={configs.smtp_host?.valor}
                onChange={(e) => handleChange('smtp_host', e.target.value)}
                placeholder="smtp.mailtrap.io"
              />
            </div>
            <div className="space-y-2">
              <Label>Porta SMTP</Label>
              <Input
                type="number"
                value={configs.smtp_port?.valor}
                onChange={(e) => handleChange('smtp_port', e.target.value)}
                placeholder="587"
              />
            </div>
            <div className="space-y-2">
              <Label>Usuário</Label>
              <Input
                value={configs.smtp_user?.valor}
                onChange={(e) => handleChange('smtp_user', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Senha</Label>
              <Input
                type="password"
                value={configs.smtp_pass?.valor}
                onChange={(e) => handleChange('smtp_pass', e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Email de Origem (From)</Label>
              <Input
                type="email"
                value={configs.smtp_from?.valor}
                onChange={(e) => handleChange('smtp_from', e.target.value)}
                placeholder="sistema@suaempresa.com.br"
              />
            </div>
          </div>
          <div className="flex gap-4">
            <Button type="submit" disabled={loading}>
              Salvar Alterações
            </Button>
            <Button type="button" variant="secondary" onClick={handleTest} disabled={testing}>
              {testing ? 'Testando...' : 'Testar Conexão'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
