import { useState, useEffect } from 'react'
import pb from '@/lib/pocketbase/client'
import { useRealtime } from '@/hooks/use-realtime'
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
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { getErrorMessage, extractFieldErrors } from '@/lib/pocketbase/errors'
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

export default function UnidadesMedidaTab() {
  const [items, setItems] = useState<any[]>([])
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    id: '',
    nome: '',
    simbolo: '',
    descricao: '',
    ativo: true,
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const { toast } = useToast()

  const load = async () => {
    try {
      const res = await pb.collection('unidades_medida').getFullList({ sort: 'nome' })
      setItems(res)
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useRealtime('unidades_medida', () => {
    load()
  })

  const save = async () => {
    setFieldErrors({})
    try {
      const { id, ...rest } = formData

      // Quick check to avoid duplicating name or symbol
      const filter = id
        ? `(nome = "${rest.nome.replace(/"/g, '\\"')}" || simbolo = "${rest.simbolo.replace(/"/g, '\\"')}") && id != "${id}"`
        : `nome = "${rest.nome.replace(/"/g, '\\"')}" || simbolo = "${rest.simbolo.replace(/"/g, '\\"')}"`

      const existing = await pb
        .collection('unidades_medida')
        .getFirstListItem(filter)
        .catch(() => null)

      if (existing) {
        toast({
          title: 'Erro de validação',
          description: 'Esta unidade de medida ou símbolo já está cadastrado.',
          variant: 'destructive',
        })
        const errors: Record<string, string> = {}
        if (existing.nome.toLowerCase() === rest.nome.toLowerCase())
          errors.nome = 'Já existe uma unidade cadastrada com este nome.'
        if (existing.simbolo.toLowerCase() === rest.simbolo.toLowerCase())
          errors.simbolo = 'Já existe uma unidade cadastrada com este símbolo.'
        setFieldErrors(errors)
        return
      }

      const { created, updated, collectionId, collectionName, expand, ...cleanData } = rest as any

      if (id) {
        const currentRecord = items.find((item) => item.id === id) || {}
        const payload = { ...currentRecord, ...cleanData }
        delete payload.created
        delete payload.updated
        delete payload.collectionId
        delete payload.collectionName
        delete payload.expand

        await pb.collection('unidades_medida').update(id, payload)
      } else {
        await pb.collection('unidades_medida').create(cleanData)
      }

      setOpen(false)
      toast({ title: 'Sucesso', description: 'Registro atualizado com sucesso.' })
    } catch (e: any) {
      const extractedErrors = extractFieldErrors(e)
      const isUniqueError =
        e?.response?.data?.nome?.code === 'validation_not_unique' ||
        getErrorMessage(e).toLowerCase().includes('unique')

      if (isUniqueError) {
        extractedErrors.nome =
          extractedErrors.nome || 'Já existe uma unidade de medida cadastrada com este nome.'
        toast({
          title: 'Erro de validação',
          description: 'Esta unidade de medida ou símbolo já está cadastrado.',
          variant: 'destructive',
        })
      } else if (Object.keys(extractedErrors).length > 0) {
        toast({
          title: 'Erro de validação',
          description: 'Verifique os campos preenchidos.',
          variant: 'destructive',
        })
      } else {
        toast({ title: 'Erro', description: getErrorMessage(e), variant: 'destructive' })
      }

      setFieldErrors(extractedErrors)
    }
  }

  const confirmRemove = async () => {
    if (!deleteId) return
    try {
      await pb.collection('unidades_medida').delete(deleteId)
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
        <h2 className="text-xl font-semibold">Unidades de Medida</h2>
        <Dialog
          open={open}
          onOpenChange={(val) => {
            setOpen(val)
            if (!val) setFieldErrors({})
          }}
        >
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setFormData({ id: '', nome: '', simbolo: '', descricao: '', ativo: true })
                setFieldErrors({})
              }}
            >
              Nova Unidade
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{formData.id ? 'Editar' : 'Nova'} Unidade</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                />
                {fieldErrors.nome && <p className="text-sm text-red-500">{fieldErrors.nome}</p>}
              </div>
              <div className="space-y-2">
                <Label>Símbolo</Label>
                <Input
                  value={formData.simbolo}
                  onChange={(e) => setFormData({ ...formData, simbolo: e.target.value })}
                />
                {fieldErrors.simbolo && (
                  <p className="text-sm text-red-500">{fieldErrors.simbolo}</p>
                )}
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
            <TableHead>Símbolo</TableHead>
            <TableHead>Ativo</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((i) => (
            <TableRow key={i.id}>
              <TableCell className="font-medium">{i.nome}</TableCell>
              <TableCell>{i.simbolo}</TableCell>
              <TableCell>{i.ativo ? 'Sim' : 'Não'}</TableCell>
              <TableCell className="text-right space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormData(i)
                    setFieldErrors({})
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
              <TableCell colSpan={4} className="text-center py-4">
                Nenhuma unidade cadastrada.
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
