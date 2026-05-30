import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

export default function TabSeguranca() {
  const { toast } = useToast()
  const [configs, setConfigs] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    pb.collection('configuracao_seguranca').getFullList().then(setConfigs).catch(console.error)
  }, [])

  const handleChange = (id: string, valor: string) => {
    setConfigs((prev) => prev.map((c) => (c.id === id ? { ...c, valor } : c)))
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const promises = configs.map((c) =>
        pb.collection('configuracao_seguranca').update(c.id, { valor: c.valor }),
      )
      await Promise.all(promises)
      toast({ title: 'Políticas de segurança atualizadas' })
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Políticas de Segurança</CardTitle>
        <CardDescription>Gerencie regras de senhas, tentativas de login e sessões.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {configs.map((c) => (
            <div key={c.id} className="space-y-2 border p-4 rounded-md">
              <Label>{c.descricao || c.chave}</Label>
              {c.valor === 'true' || c.valor === 'false' ? (
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={c.valor === 'true'}
                    onCheckedChange={(v) => handleChange(c.id, v ? 'true' : 'false')}
                  />
                  <span className="text-sm text-muted-foreground">
                    {c.valor === 'true' ? 'Sim' : 'Não'}
                  </span>
                </div>
              ) : (
                <Input
                  type="number"
                  value={c.valor}
                  onChange={(e) => handleChange(c.id, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
        <Button onClick={handleSave} disabled={loading}>
          Salvar Políticas
        </Button>
      </CardContent>
    </Card>
  )
}
