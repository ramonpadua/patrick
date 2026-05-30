import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'

const variables = [
  '{{CLIENTE_NOME}}',
  '{{VALOR}}',
  '{{DATA}}',
  '{{NUMERO_CONTROLE}}',
  '{{ENDERECO}}',
  '{{CPF_CNPJ}}',
]

export default function AdminModelosDocumentoPage() {
  const { toast } = useToast()
  const [items, setItems] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState<any>({
    tipo: 'prestacao_servicos',
    conteudo_template: '',
  })

  const fetchItems = () => pb.collection('modelos_contrato').getFullList().then(setItems)
  useEffect(() => {
    fetchItems()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (formData.id) await pb.collection('modelos_contrato').update(formData.id, formData)
      else await pb.collection('modelos_contrato').create(formData)
      toast({ title: 'Salvo com sucesso' })
      setOpen(false)
      fetchItems()
    } catch (e) {
      toast({ title: 'Erro', variant: 'destructive' })
    }
  }

  const insertVar = (v: string) => {
    setFormData((prev: any) => ({ ...prev, conteudo_template: prev.conteudo_template + ' ' + v }))
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Modelos de Documentos</h1>
        <Button
          onClick={() => {
            setFormData({ tipo: 'prestacao_servicos', conteudo_template: '' })
            setOpen(true)
          }}
        >
          Novo Modelo
        </Button>
      </div>
      <Table className="bg-white border rounded-lg">
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((i) => (
            <TableRow key={i.id}>
              <TableCell>{i.nome}</TableCell>
              <TableCell className="capitalize">{i.tipo.replace('_', ' ')}</TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormData(i)
                    setOpen(true)
                  }}
                >
                  Editar Editor
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editor de Modelo</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome do Modelo</Label>
                <Input
                  required
                  value={formData.nome || ''}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select
                  value={formData.tipo}
                  onValueChange={(v) => setFormData({ ...formData, tipo: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="prestacao_servicos">Prestação de Serviços</SelectItem>
                    <SelectItem value="obra">Obra</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Variáveis Dinâmicas</Label>
              <div className="flex flex-wrap gap-2">
                {variables.map((v) => (
                  <Button
                    key={v}
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => insertVar(v)}
                  >
                    {v}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Conteúdo do Template</Label>
              <Textarea
                required
                rows={15}
                className="font-mono text-sm"
                value={formData.conteudo_template || ''}
                onChange={(e) => setFormData({ ...formData, conteudo_template: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full">
              Salvar Modelo
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
