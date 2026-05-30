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
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import { useRealtime } from '@/hooks/use-realtime'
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

export default function FatoresMultiplicacaoTab() {
  const [fatores, setFatores] = useState<any[]>([])
  const [deleteId, setDeleteId] = useState<{ type: 'fator' | 'nivel'; id: string } | null>(null)
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({ id: '', nome: '', descricao: '', ativo: true })
  const [niveisOpen, setNiveisOpen] = useState(false)
  const [activeFator, setActiveFator] = useState<any>(null)
  const [niveis, setNiveis] = useState<any[]>([])
  const [novoNivel, setNovoNivel] = useState({ nome: '', multiplicador: 1.0 })
  const { toast } = useToast()

  const loadFatores = async () => {
    try {
      setFatores(await pb.collection('fatores_multiplicacao').getFullList({ sort: 'nome' }))
    } catch (e) {
      console.error(e)
    }
  }
  useEffect(() => {
    loadFatores()
  }, [])

  useRealtime('fatores_multiplicacao', () => {
    loadFatores()
  })

  useRealtime('niveis_fator', () => {
    if (activeFator) openNiveis(activeFator)
  })

  const saveFator = async () => {
    try {
      const { id, created, updated, collectionId, collectionName, expand, ...cleanData } =
        formData as any
      if (formData.id) {
        const currentRecord = fatores.find((item) => item.id === formData.id) || {}
        const payload = { ...currentRecord, ...cleanData }
        delete payload.created
        delete payload.updated
        delete payload.collectionId
        delete payload.collectionName
        delete payload.expand

        await pb.collection('fatores_multiplicacao').update(formData.id, payload)
      } else {
        await pb.collection('fatores_multiplicacao').create(cleanData)
      }
      setOpen(false)
      loadFatores()
      toast({ title: 'Sucesso', description: 'Registro atualizado com sucesso.' })
    } catch (e) {
      toast({ title: 'Erro', description: getErrorMessage(e), variant: 'destructive' })
    }
  }

  const confirmRemove = async () => {
    if (!deleteId) return
    try {
      if (deleteId.type === 'fator') {
        await pb.collection('fatores_multiplicacao').delete(deleteId.id)
        loadFatores()
      } else {
        await pb.collection('niveis_fator').delete(deleteId.id)
        if (activeFator) openNiveis(activeFator)
      }
      toast({ title: 'Sucesso', description: 'Registro excluído com sucesso.' })
    } catch (e: any) {
      toast({ title: 'Erro', description: getErrorMessage(e), variant: 'destructive' })
    } finally {
      setDeleteId(null)
    }
  }

  const openNiveis = async (fator: any) => {
    setActiveFator(fator)
    setNiveisOpen(true)
    try {
      setNiveis(
        await pb
          .collection('niveis_fator')
          .getFullList({ filter: `fator_id='${fator.id}'`, sort: 'multiplicador' }),
      )
    } catch (e) {
      console.error(e)
    }
  }

  const saveNivel = async () => {
    try {
      await pb.collection('niveis_fator').create({
        fator_id: activeFator.id,
        nome: novoNivel.nome,
        multiplicador: parseFloat(novoNivel.multiplicador.toString()),
      })
      setNovoNivel({ nome: '', multiplicador: 1.0 })
      openNiveis(activeFator)
      toast({ title: 'Sucesso', description: 'Registro atualizado com sucesso.' })
    } catch (e) {
      toast({ title: 'Erro', description: getErrorMessage(e), variant: 'destructive' })
    }
  }

  return (
    <div className="space-y-4 bg-white p-6 rounded-lg border shadow-sm">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Fatores de Multiplicação</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setFormData({ id: '', nome: '', descricao: '', ativo: true })}>
              Novo Fator
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{formData.id ? 'Editar' : 'Novo'} Fator</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                />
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
              <Button className="w-full" onClick={saveFator}>
                Salvar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={niveisOpen} onOpenChange={setNiveisOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Níveis do Fator: {activeFator?.nome}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="flex gap-2 items-end">
              <div className="flex-1 space-y-1">
                <Label>Nome do Nível</Label>
                <Input
                  value={novoNivel.nome}
                  onChange={(e) => setNovoNivel({ ...novoNivel, nome: e.target.value })}
                />
              </div>
              <div className="w-32 space-y-1">
                <Label>Multiplicador (x)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={novoNivel.multiplicador}
                  onChange={(e) =>
                    setNovoNivel({ ...novoNivel, multiplicador: parseFloat(e.target.value) || 0 })
                  }
                />
              </div>
              <Button onClick={saveNivel}>Adicionar</Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Multiplicador</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {niveis.map((n) => (
                  <TableRow key={n.id}>
                    <TableCell>{n.nome}</TableCell>
                    <TableCell>x {n.multiplicador}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500"
                        onClick={() => setDeleteId({ type: 'nivel', id: n.id })}
                      >
                        Remover
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {niveis.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-4">
                      Nenhum nível cadastrado. O fator precisa de 2 ou mais níveis para funcionar.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Descrição</TableHead>
            <TableHead>Ativo</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {fatores.map((i) => (
            <TableRow key={i.id}>
              <TableCell className="font-medium">{i.nome}</TableCell>
              <TableCell>{i.descricao}</TableCell>
              <TableCell>{i.ativo ? 'Sim' : 'Não'}</TableCell>
              <TableCell className="text-right space-x-2">
                <Button variant="outline" size="sm" onClick={() => openNiveis(i)}>
                  Gerenciar Níveis
                </Button>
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
                  onClick={() => setDeleteId({ type: 'fator', id: i.id })}
                >
                  Excluir
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {fatores.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-4">
                Nenhum fator cadastrado.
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
