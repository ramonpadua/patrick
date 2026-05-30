import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import UnidadesMedidaTab from './UnidadesMedidaTab'
import CustosOperacionaisTab from './CustosOperacionaisTab'
import FatoresMultiplicacaoTab from './FatoresMultiplicacaoTab'
import MargensLucroTab from './MargensLucroTab'
import ImpostosTaxasTab from './ImpostosTaxasTab'
import SimuladorPrecificacaoTab from './SimuladorPrecificacaoTab'
import CondicoesGeraisTab from './CondicoesGeraisTab'

export default function AdminConfiguracoesPrecificacaoPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configurações de Precificação</h1>
        <p className="text-muted-foreground mt-2">
          Gerencie unidades, custos operacionais, fatores, margens e impostos para simular
          orçamentos.
        </p>
      </div>

      <Tabs defaultValue="unidades" className="w-full">
        <TabsList className="flex w-full flex-wrap mb-4 h-auto">
          <TabsTrigger value="unidades">Unidades</TabsTrigger>
          <TabsTrigger value="custos">Custos</TabsTrigger>
          <TabsTrigger value="fatores">Fatores</TabsTrigger>
          <TabsTrigger value="margens">Margens</TabsTrigger>
          <TabsTrigger value="impostos">Impostos</TabsTrigger>
          <TabsTrigger value="condicoes">Condições Gerais</TabsTrigger>
          <TabsTrigger value="simulador">Simulador</TabsTrigger>
        </TabsList>
        <TabsContent value="unidades">
          <UnidadesMedidaTab />
        </TabsContent>
        <TabsContent value="custos">
          <CustosOperacionaisTab />
        </TabsContent>
        <TabsContent value="fatores">
          <FatoresMultiplicacaoTab />
        </TabsContent>
        <TabsContent value="margens">
          <MargensLucroTab />
        </TabsContent>
        <TabsContent value="impostos">
          <ImpostosTaxasTab />
        </TabsContent>
        <TabsContent value="condicoes">
          <CondicoesGeraisTab />
        </TabsContent>
        <TabsContent value="simulador">
          <SimuladorPrecificacaoTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
