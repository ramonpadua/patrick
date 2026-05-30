import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function ClienteReport() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico por Cliente</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          Recurso em desenvolvimento. Em breve você poderá visualizar o histórico completo de
          projetos e receitas por cliente.
        </div>
      </CardContent>
    </Card>
  )
}
