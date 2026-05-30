import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import { exportRelatorio } from '@/services/relatorios'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'
import pb from '@/lib/pocketbase/client'

import { VendasReport } from './VendasReport'
import { ServicosReport } from './ServicosReport'
import { ConversaoReport } from './ConversaoReport'
import { FinanceiroReport } from './FinanceiroReport'
import { ClienteReport } from './ClienteReport'
import { ServicoDemandReport } from './ServicoDemandReport'
import { AgendarRelatorioDialog } from './AgendarRelatorioDialog'

export default function RelatoriosPage() {
  const { loading } = useAuth()
  const [tab, setTab] = useState('vendas')
  const [exporting, setExporting] = useState(false)
  const [isAuthorized, setIsAuthorized] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    if (!loading && !pb.authStore.isValid) {
      setIsAuthorized(false)
    }
  }, [loading])

  const handleExport = async (formato: string) => {
    if (!pb.authStore.isValid) {
      setIsAuthorized(false)
      return
    }

    setExporting(true)
    try {
      await exportRelatorio(tab, formato)
      toast({ title: 'Exportação concluída!' })
    } catch (e: any) {
      if (e.message === 'Não autorizado' || e?.status === 401) {
        setIsAuthorized(false)
      } else {
        toast({ title: 'Erro ao exportar', variant: 'destructive' })
      }
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!isAuthorized || !pb.authStore.isValid) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground">
            Analise o desempenho e a saúde financeira do seu negócio.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AgendarRelatorioDialog />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleExport('pdf')} disabled={exporting}>
              <Download className="w-4 h-4 mr-2" /> PDF
            </Button>
            <Button variant="outline" onClick={() => handleExport('xlsx')} disabled={exporting}>
              <Download className="w-4 h-4 mr-2" /> Excel
            </Button>
          </div>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <div className="overflow-x-auto pb-2 mb-4">
          <TabsList className="inline-flex min-w-full">
            <TabsTrigger value="vendas">Vendas</TabsTrigger>
            <TabsTrigger value="servicos">Serviços</TabsTrigger>
            <TabsTrigger value="conversao">Conversão</TabsTrigger>
            <TabsTrigger value="financeiro">Financeiro</TabsTrigger>
            <TabsTrigger value="cliente">Por Cliente</TabsTrigger>
            <TabsTrigger value="servico">Por Serviço</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="vendas" className="mt-0">
          <VendasReport />
        </TabsContent>
        <TabsContent value="servicos" className="mt-0">
          <ServicosReport />
        </TabsContent>
        <TabsContent value="conversao" className="mt-0">
          <ConversaoReport />
        </TabsContent>
        <TabsContent value="financeiro" className="mt-0">
          <FinanceiroReport />
        </TabsContent>
        <TabsContent value="cliente" className="mt-0">
          <ClienteReport />
        </TabsContent>
        <TabsContent value="servico" className="mt-0">
          <ServicoDemandReport />
        </TabsContent>
      </Tabs>
    </div>
  )
}
