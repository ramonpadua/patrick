import { useState, useEffect } from 'react'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { sanitizePayload } from '@/lib/utils'
import { useRealtime } from '@/hooks/use-realtime'

export default function ImpostosTaxasTab() {
  const [items, setItems] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    id: '',
    nome: '',
    porcentagem: 0,
    tipo: 'imposto',
    descricao: '',
    ativo: true,
  })
  const { toast } = useToast()

  const load = async () => {
    try {
      setItems(await pb.collection('impostos_taxas').getFullList({ sort: 'nome' }))
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useRealtime('impostos_taxas', () => {
    load()
  })

  const save = async () => {
    try {
      const formPayload = { ...formData, porcentagem: parseFloat(formData.porcentagem.toString()) }
      const { id, created, updated, collectionId, collectionName, expand, ...cleanData } =
        formPayload as any
      if (formData.id) {
        const currentRecord = items.find((item) => item.id === formData.id) || {}
        const payload = { ...currentRecord, ...cleanData }
        delete payload.created
        delete payload.updated
        delete payload.collectionId
        delete payload.collectionName
        delete payload.expand

        await pb.collection('impostos_taxas').update(formData.id, payload)
      } else {
        await pb.collection('impostos_taxas').create(cleanData)
      }
      setOpen(false)
      load()
      toast({ title: 'Sucesso', description: 'Registro atualizado com sucesso.' })
    } catch (e) {
      toast({ title: 'Erro', description: getErrorMessage(e), variant: 'destructive' })
    }
  }

  const confirmRemove = async () => {
    if (!deleteId) return
    try {
      await pb.collection('impostos_taxas').delete(deleteId)
      load()
      toast({ title: 'Sucesso', description: 'Registro excluído com sucesso.' })
    } catch (e: any) {
      toast({ title: 'Erro', description: getErrorMessage(e), variant: 'destructive' })
    } finally {
      setDeleteId(null)
    }
  }

  return (
    <div className="space-y-4 bg-white p-6 rounded-lg border shadow-sm">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Impostos e Taxas</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() =>
                setFormData({
                  id: '',
                  nome: '',
                  porcentagem: 0,
                  tipo: 'imposto',
                  descricao: '',
                  ativo: true,
                })
              }
            >
              Novo Imposto
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{formData.id ? 'Editar' : 'Novo'} Imposto</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Porcentagem (%)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.porcentagem}
                    onChange={(e) =>
                      setFormData({ ...formData, porcentagem: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select
                    value={formData.tipo}
                    onValueChange={(v) => setFormData({ ...formData, tipo: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="imposto">Imposto</SelectItem>
                      <SelectItem value="taxa_administrativa">Taxa Administrativa</SelectItem>
                      <SelectItem value="contingencia">Contingência</SelectItem>
                      <SelectItem value="outro">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Input
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.ativo}
                  onCheckedChange={(c) => setFormData({ ...formData, ativo: c })}
                />
                <Label>Ativo</Label>
              </div>
              <Button className="w-full" onClick={save}>
                Salvar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Porcentagem</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Ativo</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((i) => (
            <TableRow key={i.id}>
              <TableCell className="font-medium">{i.nome}</TableCell>
              <TableCell>{i.porcentagem}%</TableCell>
              <TableCell className="capitalize">{i.tipo.replace('_', ' ')}</TableCell>
              <TableCell>{i.ativo ? 'Sim' : 'Não'}</TableCell>
              <TableCell className="text-right space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormData(i)
                    setOpen(true)
                  }}
                >
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-700"
                  onClick={() => setDeleteId(i.id)}
                >
                  Excluir
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {items.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-4">
                Nenhum imposto ou taxa cadastrado.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Você tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={(e) => {
                e.preventDefault()
                confirmRemove()
              }}
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
