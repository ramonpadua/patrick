import { useEffect, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { DashboardFinanceiro } from './DashboardFinanceiro'
import { TabelaFinanceiro } from './TabelaFinanceiro'
import { FinanceiroFormDialog } from './FinanceiroFormDialog'
import { getLancamentos, updateLancamento, deleteLancamento } from '@/services/financeiro'
import { useRealtime } from '@/hooks/use-realtime'
import { useToast } from '@/hooks/use-toast'

export default function FinanceiroPage() {
  const { toast } = useToast()
  const [records, setRecords] = useState<any[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)

  const loadData = async () => {
    try {
      const data = await getLancamentos()
      setRecords(data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadData()
  }, [])
  useRealtime('financeiro', () => {
    loadData()
  })

  const handlePay = async (id: string) => {
    try {
      await updateLancamento(id, {
        status: 'pago',
        data_pagamento: new Date().toISOString(),
      })
      toast({ title: 'Sucesso', description: 'Lançamento baixado com sucesso.' })
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' })
    }
  }

  const handleCancel = async (id: string) => {
    try {
      await deleteLancamento(id)
      toast({ title: 'Sucesso', description: 'Lançamento cancelado.' })
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' })
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Financeiro</h1>
          <p className="text-muted-foreground">
            Gerencie o fluxo de caixa, contas a pagar e a receber.
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Novo Lançamento
        </Button>
      </div>

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="receber">Contas a Receber</TabsTrigger>
          <TabsTrigger value="pagar">Contas a Pagar</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4">
          <DashboardFinanceiro records={records} />
        </TabsContent>

        <TabsContent value="receber">
          <TabelaFinanceiro
            records={records}
            tipo="receita"
            onPay={handlePay}
            onCancel={handleCancel}
          />
        </TabsContent>

        <TabsContent value="pagar">
          <TabelaFinanceiro
            records={records}
            tipo="despesa"
            onPay={handlePay}
            onCancel={handleCancel}
          />
        </TabsContent>
      </Tabs>

      <FinanceiroFormDialog open={isFormOpen} onOpenChange={setIsFormOpen} onSuccess={loadData} />
    </div>
  )
}
