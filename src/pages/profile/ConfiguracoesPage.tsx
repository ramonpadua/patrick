import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useTheme } from '@/components/theme-provider'
import pb from '@/lib/pocketbase/client'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { Loader2, MonitorSmartphone, Moon, Sun, Laptop, ShieldAlert } from 'lucide-react'

export default function ConfiguracoesPage() {
  const { user, signOut } = useAuth()
  const { theme, setTheme } = useTheme()
  const [loading, setLoading] = useState(false)

  // Settings State
  const [settings, setSettings] = useState({
    tema: (user?.tema as string) || 'system',
    idioma: (user?.idioma as string) || 'pt-BR',
    notificacoes_email: user?.notificacoes_email ?? true,
    notificacoes_whatsapp: user?.notificacoes_whatsapp ?? true,
    notificacoes_sistema: user?.notificacoes_sistema ?? true,
    mostrar_email: user?.mostrar_email ?? true,
    mostrar_telefone: user?.mostrar_telefone ?? true,
  })

  // Password State
  const [pwd, setPwd] = useState({ old: '', new: '', confirm: '' })

  const handleSettingsSave = async (key: keyof typeof settings, value: any) => {
    if (!user?.id) {
      toast.error('Sessão inválida. Por favor, faça login novamente.')
      return
    }

    if (key === 'tema' && !['light', 'dark', 'system'].includes(value)) {
      toast.error('Valor de tema inválido')
      return
    }

    try {
      const newSettings = { ...settings, [key]: value }
      setSettings(newSettings)
      await pb.collection('users').update(user.id, { [key]: value })

      if (key === 'tema') setTheme(value)

      toast.success('Configuração atualizada')
    } catch (error: any) {
      const fieldError = error?.response?.data?.[key]?.message
      toast.error(fieldError || 'Erro ao salvar configuração')
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) {
      return toast.error('Sessão inválida. Por favor, faça login novamente.')
    }

    if (pwd.new !== pwd.confirm) {
      return toast.error('A nova senha e a confirmação não conferem.')
    }
    if (pwd.new.length < 8) {
      return toast.error('A nova senha deve ter pelo menos 8 caracteres.')
    }

    setLoading(true)
    try {
      await pb.collection('users').update(user.id, {
        oldPassword: pwd.old,
        password: pwd.new,
        passwordConfirm: pwd.confirm,
      })
      toast.success('Senha alterada com sucesso!')
      setPwd({ old: '', new: '', confirm: '' })
    } catch (error) {
      toast.error('Erro ao alterar senha. Verifique a senha atual.')
    } finally {
      setLoading(false)
    }
  }

  const handleRevokeSessions = async () => {
    try {
      await pb.send('/backend/v1/usuario/revogar-sessoes', {
        method: 'POST',
        headers: {
          Authorization: pb.authStore.token ? `Bearer ${pb.authStore.token}` : '',
        },
      })
      toast.success('Sessões revogadas. Você será desconectado.')
      setTimeout(() => signOut(), 2000)
    } catch (error: any) {
      const errorMessage = error?.response?.message || 'Erro ao revogar sessões.'
      toast.error(errorMessage)
    }
  }

  // Mock sessions
  const sessions = [
    {
      id: 1,
      device: 'MacBook Pro - Chrome',
      location: 'São Paulo, BR',
      current: true,
      time: new Date().toLocaleString(),
    },
    {
      id: 2,
      device: 'iPhone 13 - Safari',
      location: 'São Paulo, BR',
      current: false,
      time: 'Ontem, 14:30',
    },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground">Gerencie suas preferências de sistema e segurança.</p>
      </div>

      <Tabs defaultValue="aparencia" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto">
          <TabsTrigger value="aparencia" className="py-3">
            Aparência
          </TabsTrigger>
          <TabsTrigger value="notificacoes" className="py-3">
            Notificações
          </TabsTrigger>
          <TabsTrigger value="seguranca" className="py-3">
            Segurança
          </TabsTrigger>
          <TabsTrigger value="privacidade" className="py-3">
            Privacidade
          </TabsTrigger>
        </TabsList>

        <TabsContent value="aparencia" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Aparência Pessoal</CardTitle>
              <CardDescription>Personalize o seu tema e o idioma da interface.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <Label className="text-base">Tema</Label>
                <RadioGroup
                  value={settings.tema}
                  onValueChange={(v) => handleSettingsSave('tema', v)}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <Label
                    htmlFor="theme-light"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <RadioGroupItem value="light" id="theme-light" className="sr-only" />
                    <Sun className="mb-3 h-6 w-6" />
                    <span>Claro</span>
                  </Label>
                  <Label
                    htmlFor="theme-dark"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <RadioGroupItem value="dark" id="theme-dark" className="sr-only" />
                    <Moon className="mb-3 h-6 w-6" />
                    <span>Escuro</span>
                  </Label>
                  <Label
                    htmlFor="theme-system"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <RadioGroupItem value="system" id="theme-system" className="sr-only" />
                    <MonitorSmartphone className="mb-3 h-6 w-6" />
                    <span>Sistema (Auto)</span>
                  </Label>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Idioma de Preferência</Label>
                <Select
                  value={settings.idioma}
                  onValueChange={(v) => handleSettingsSave('idioma', v)}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Selecione um idioma" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                    <SelectItem value="en-US">Inglês (EUA)</SelectItem>
                    <SelectItem value="es-ES">Espanhol (Espanha)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notificacoes" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Preferências de Notificação</CardTitle>
              <CardDescription>
                Escolha como você deseja receber atualizações e alertas.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2">
                <div className="flex flex-col space-y-1">
                  <Label>Notificações por E-mail</Label>
                  <span className="text-sm text-muted-foreground">
                    Receba resumos diários e alertas importantes no seu e-mail.
                  </span>
                </div>
                <Switch
                  checked={settings.notificacoes_email}
                  onCheckedChange={(v) => handleSettingsSave('notificacoes_email', v)}
                />
              </div>
              <div className="flex items-center justify-between space-x-2">
                <div className="flex flex-col space-y-1">
                  <Label>Notificações via WhatsApp</Label>
                  <span className="text-sm text-muted-foreground">
                    Receba mensagens instantâneas no seu número cadastrado.
                  </span>
                </div>
                <Switch
                  checked={settings.notificacoes_whatsapp}
                  onCheckedChange={(v) => handleSettingsSave('notificacoes_whatsapp', v)}
                />
              </div>
              <div className="flex items-center justify-between space-x-2">
                <div className="flex flex-col space-y-1">
                  <Label>Notificações do Sistema</Label>
                  <span className="text-sm text-muted-foreground">
                    Alertas dentro da plataforma (balões e painel lateral).
                  </span>
                </div>
                <Switch
                  checked={settings.notificacoes_sistema}
                  onCheckedChange={(v) => handleSettingsSave('notificacoes_sistema', v)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seguranca" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Alterar Senha</CardTitle>
              <CardDescription>
                Mantenha sua conta segura atualizando sua senha regularmente.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <Label>Senha Atual</Label>
                  <Input
                    type="password"
                    required
                    value={pwd.old}
                    onChange={(e) => setPwd({ ...pwd, old: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nova Senha</Label>
                  <Input
                    type="password"
                    required
                    minLength={8}
                    value={pwd.new}
                    onChange={(e) => setPwd({ ...pwd, new: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Confirme a Nova Senha</Label>
                  <Input
                    type="password"
                    required
                    minLength={8}
                    value={pwd.confirm}
                    onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Atualizar Senha
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sessões Ativas</CardTitle>
              <CardDescription>Dispositivos que acessaram sua conta recentemente.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-muted rounded-full">
                        <Laptop className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium flex items-center gap-2">
                          {s.device}
                          {s.current && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                              Atual
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {s.location} • {s.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter className="bg-muted/50 py-4">
              <Button variant="destructive" onClick={handleRevokeSessions}>
                <ShieldAlert className="w-4 h-4 mr-2" />
                Revogar todas as outras sessões
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="privacidade" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Privacidade de Perfil</CardTitle>
              <CardDescription>
                Controle quem pode ver suas informações de contato internamente.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2">
                <div className="flex flex-col space-y-1">
                  <Label>Mostrar E-mail</Label>
                  <span className="text-sm text-muted-foreground">
                    Permitir que outros usuários vejam seu e-mail no diretório.
                  </span>
                </div>
                <Switch
                  checked={settings.mostrar_email}
                  onCheckedChange={(v) => handleSettingsSave('mostrar_email', v)}
                />
              </div>
              <div className="flex items-center justify-between space-x-2">
                <div className="flex flex-col space-y-1">
                  <Label>Mostrar Telefone</Label>
                  <span className="text-sm text-muted-foreground">
                    Permitir que outros usuários vejam seu telefone de contato.
                  </span>
                </div>
                <Switch
                  checked={settings.mostrar_telefone}
                  onCheckedChange={(v) => handleSettingsSave('mostrar_telefone', v)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
