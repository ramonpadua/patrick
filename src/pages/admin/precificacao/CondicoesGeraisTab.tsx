import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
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
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import pb from '@/lib/pocketbase/client'

export default function CondicoesGeraisTab() {
  const [condicoes, setCondicoes] = useState<any[]>([])
  const [categorias, setCategorias] = useState<any[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    titulo: '',
    conteudo: '',
    ativo: true,
    categorias_vinculadas: [] as string[],
  })
  const { toast } = useToast()

  const loadData = async () => {
    try {
      const [conds, cats] = await Promise.all([
        pb.collection('condicoes_gerais').getFullList({ expand: 'categorias_vinculadas' }),
        pb.collection('categoria_servico').getFullList(),
      ])
      setCondicoes(conds)
      setCategorias(cats)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenNew = () => {
    setEditingId(null)
    setFormData({ titulo: '', conteudo: '', ativo: true, categorias_vinculadas: [] })
    setIsDialogOpen(true)
  }

  const handleEdit = (item: any) => {
    setEditingId(item.id)
    setFormData({
      titulo: item.titulo,
      conteudo: item.conteudo,
      ativo: item.ativo,
      categorias_vinculadas: item.categorias_vinculadas || [],
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.titulo || !formData.conteudo) {
      return toast({ title: 'Preencha título e conteúdo', variant: 'destructive' })
    }
    try {
      const { id, created, updated, collectionId, collectionName, expand, ...cleanData } =
        formData as any
      if (editingId) {
        await pb.collection('condicoes_gerais').update(editingId, cleanData)
        toast({ title: 'Sucesso', description: 'Registro atualizado com sucesso.' })
      } else {
        await pb.collection('condicoes_gerais').create(cleanData)
        toast({ title: 'Sucesso', description: 'Registro atualizado com sucesso.' })
      }
      setIsDialogOpen(false)
      loadData()
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message || 'Erro ao salvar', variant: 'destructive' })
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Deseja excluir esta condição?')) {
      try {
        await pb.collection('condicoes_gerais').delete(id)
        toast({ title: 'Sucesso', description: 'Registro excluído com sucesso.' })
        loadData()
      } catch (err: any) {
        toast({
          title: 'Erro',
          description: err.message || 'Erro ao excluir',
          variant: 'destructive',
        })
      }
    }
  }

  const toggleCategoria = (catId: string, checked: boolean) => {
    setFormData((prev) => {
      if (checked) return { ...prev, categorias_vinculadas: [...prev.categorias_vinculadas, catId] }
      return {
        ...prev,
        categorias_vinculadas: prev.categorias_vinculadas.filter((id) => id !== catId),
      }
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Gerencie as cláusulas e condições gerais que podem ser inseridas nas propostas
          automaticamente por categoria.
        </p>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenNew}>
              <Plus className="w-4 h-4 mr-2" /> Nova Condição
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Editar Condição' : 'Nova Condição'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Título *</Label>
                <Input
                  value={formData.titulo}
                  onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Conteúdo (HTML permitido) *</Label>
                <Textarea
                  rows={6}
                  value={formData.conteudo}
                  onChange={(e) => setFormData({ ...formData, conteudo: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Categorias Vinculadas</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 border p-4 rounded-md bg-muted/30">
                  {categorias.map((cat) => (
                    <div key={cat.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`cat-${cat.id}`}
                        checked={formData.categorias_vinculadas.includes(cat.id)}
                        onCheckedChange={(c) => toggleCategoria(cat.id, !!c)}
                      />
                      <label htmlFor={`cat-${cat.id}`} className="text-sm cursor-pointer">
                        {cat.nome}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="ativo"
                  checked={formData.ativo}
                  onCheckedChange={(c) => setFormData({ ...formData, ativo: !!c })}
                />
                <label htmlFor="ativo" className="text-sm cursor-pointer">
                  Ativo
                </label>
              </div>
              <Button onClick={handleSave} className="w-full">
                Salvar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Categorias Vinculadas</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {condicoes.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.titulo}</TableCell>
                <TableCell className="max-w-[250px] truncate">
                  {c.expand?.categorias_vinculadas?.map((cv: any) => (
                    <Badge key={cv.id} variant="secondary" className="mr-1 mb-1">
                      {cv.nome}
                    </Badge>
                  ))}
                </TableCell>
                <TableCell>
                  <Badge variant={c.ativo ? 'default' : 'secondary'}>
                    {c.ativo ? 'Ativo' : 'Inativo'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(c)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => handleDelete(c.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {condicoes.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                  Nenhuma condição cadastrada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
