import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import { maskCEP, unmask } from '@/utils/masks'

const keys = [
  'empresa_nome',
  'empresa_cnpj',
  'empresa_email',
  'empresa_telefone',
  'empresa_endereco',
  'empresa_cep',
]

export default function TabEmpresa() {
  const { toast } = useToast()
  const [configs, setConfigs] = useState<Record<string, { id?: string; valor: string }>>({})
  const [loading, setLoading] = useState(false)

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
            .create({ chave, valor: data?.valor || '', tipo: 'string', categoria: 'empresa' })
      })
      await Promise.all(promises)
      toast({ title: 'Configurações da Empresa salvas com sucesso' })
    } catch (err) {
      toast({ title: 'Erro', description: getErrorMessage(err), variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  if (!Object.keys(configs).length) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dados da Empresa</CardTitle>
        <CardDescription>
          Informações institucionais utilizadas em relatórios, propostas e contratos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nome da Empresa</Label>
              <Input
                value={configs.empresa_nome?.valor}
                onChange={(e) => handleChange('empresa_nome', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>CNPJ</Label>
              <Input
                value={configs.empresa_cnpj?.valor}
                onChange={(e) => handleChange('empresa_cnpj', unmask(e.target.value))}
                required
                placeholder="00.000.000/0000-00"
              />
            </div>
            <div className="space-y-2">
              <Label>Email Corporativo</Label>
              <Input
                type="email"
                value={configs.empresa_email?.valor}
                onChange={(e) => handleChange('empresa_email', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Telefone</Label>
              <Input
                value={configs.empresa_telefone?.valor}
                onChange={(e) => handleChange('empresa_telefone', e.target.value)}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Endereço Completo</Label>
              <Input
                value={configs.empresa_endereco?.valor}
                onChange={(e) => handleChange('empresa_endereco', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>CEP</Label>
              <Input
                value={maskCEP(configs.empresa_cep?.valor || '')}
                onChange={(e) => handleChange('empresa_cep', e.target.value)}
                placeholder="00000-000"
              />
            </div>
          </div>
          <Button type="submit" disabled={loading}>
            Salvar Alterações
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
