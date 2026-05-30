import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function ServicoDemandReport() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tendência de Demanda por Serviço</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          Recurso em desenvolvimento. Em breve você poderá visualizar as tendências de demanda de
          cada tipo de serviço.
        </div>
      </CardContent>
    </Card>
  )
}
