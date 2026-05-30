import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function TabRelatorios() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Configurações de Relatórios</CardTitle>
        <CardDescription>
          Defina logo e cabeçalhos padrão para os documentos gerados.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2 max-w-md">
          <Label>Logo do Relatório</Label>
          <Input type="file" accept="image/*" />
          <p className="text-xs text-muted-foreground">Tamanho recomendado: 300x100px. Máx: 5MB.</p>
        </div>
        <div className="space-y-2 max-w-md">
          <Label>Texto do Rodapé</Label>
          <Input placeholder="Gerado por Sistema de Cadastro" />
        </div>
        <Button>Salvar Definições</Button>
      </CardContent>
    </Card>
  )
}
