import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import TabEmpresa from './configuracoes/TabEmpresa'
import TabAparencia from './configuracoes/TabAparencia'
import TabEmail from './configuracoes/TabEmail'
import TabIntegracoes from './configuracoes/TabIntegracoes'
import TabSeguranca from './configuracoes/TabSeguranca'
import TabNotificacoes from './configuracoes/TabNotificacoes'
import TabRelatorios from './configuracoes/TabRelatorios'
import TabBackup from './configuracoes/TabBackup'

export default function AdminConfiguracoesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Configurações Gerais</h1>
        <p className="text-muted-foreground">
          Gerencie as configurações globais da empresa, sistema e integrações.
        </p>
      </div>

      <Tabs defaultValue="empresa" className="flex flex-col md:flex-row gap-6">
        <TabsList className="flex flex-col h-auto w-full md:w-64 bg-transparent gap-2 items-start justify-start border-r pr-4 rounded-none">
          <TabsTrigger
            value="empresa"
            className="w-full justify-start data-[state=active]:bg-muted"
          >
            Empresa
          </TabsTrigger>
          <TabsTrigger
            value="aparencia"
            className="w-full justify-start data-[state=active]:bg-muted"
          >
            Aparência
          </TabsTrigger>
          <TabsTrigger value="email" className="w-full justify-start data-[state=active]:bg-muted">
            Email & SMTP
          </TabsTrigger>
          <TabsTrigger
            value="integracoes"
            className="w-full justify-start data-[state=active]:bg-muted"
          >
            Integrações
          </TabsTrigger>
          <TabsTrigger
            value="seguranca"
            className="w-full justify-start data-[state=active]:bg-muted"
          >
            Segurança
          </TabsTrigger>
          <TabsTrigger
            value="notificacoes"
            className="w-full justify-start data-[state=active]:bg-muted"
          >
            Notificações
          </TabsTrigger>
          <TabsTrigger
            value="relatorios"
            className="w-full justify-start data-[state=active]:bg-muted"
          >
            Relatórios
          </TabsTrigger>
          <TabsTrigger value="backup" className="w-full justify-start data-[state=active]:bg-muted">
            Backup & Logs
          </TabsTrigger>
        </TabsList>
        <div className="flex-1">
          <TabsContent value="empresa" className="m-0">
            <TabEmpresa />
          </TabsContent>
          <TabsContent value="aparencia" className="m-0">
            <TabAparencia />
          </TabsContent>
          <TabsContent value="email" className="m-0">
            <TabEmail />
          </TabsContent>
          <TabsContent value="integracoes" className="m-0">
            <TabIntegracoes />
          </TabsContent>
          <TabsContent value="seguranca" className="m-0">
            <TabSeguranca />
          </TabsContent>
          <TabsContent value="notificacoes" className="m-0">
            <TabNotificacoes />
          </TabsContent>
          <TabsContent value="relatorios" className="m-0">
            <TabRelatorios />
          </TabsContent>
          <TabsContent value="backup" className="m-0">
            <TabBackup />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
