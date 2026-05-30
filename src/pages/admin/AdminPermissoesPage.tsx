import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { aplicarPermissoes } from '@/services/admin'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Trash, Settings2 } from 'lucide-react'

const modules = [
  'Clientes',
  'Propostas',
  'Contratos',
  'OS',
  'Projetos',
  'Financeiro',
  'Administração',
]
const actions = ['Ver', 'Criar', 'Editar', 'Excluir']

export default function AdminPermissoesPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [categories, setCategories] = useState<any[]>([])
  const [matrix, setMatrix] = useState<Record<string, Record<string, string[]>>>({})
  const [loading, setLoading] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [catDialogOpen, setCatDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('')

  const fetchCategories = async () => {
    if (user?.cargo !== 'administrador') return
    try {
      const cats = await pb.collection('categorias_usuario').getFullList({ sort: 'created' })
      setCategories(cats)
      const newMatrix: any = {}
      cats.forEach((c) => {
        newMatrix[c.id] = c.permissoes || {}
      })
      setMatrix(newMatrix)
      if (cats.length > 0 && !activeTab) setActiveTab(cats[0].id)
    } catch (e) {
      toast({ title: 'Erro ao carregar', variant: 'destructive' })
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [user?.cargo])

  if (user?.cargo !== 'administrador') return <Navigate to="/admin/configuracoes" replace />

  const handleToggle = (catId: string, mod: string, action: string, checked: boolean) => {
    setMatrix((prev) => {
      const next = { ...prev }
      if (!next[catId]) next[catId] = {}
      if (!next[catId][mod]) next[catId][mod] = []

      if (checked) {
        if (!next[catId][mod].includes(action)) next[catId][mod].push(action)
      } else {
        next[catId][mod] = next[catId][mod].filter((a) => a !== action)
      }
      return next
    })
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      await aplicarPermissoes(matrix)
      toast({ title: 'Permissões salvas e aplicadas com sucesso.' })
    } catch (e) {
      toast({ title: 'Erro ao salvar', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await pb.collection('categorias_usuario').create({ nome: newCatName, permissoes: {} })
      toast({ title: 'Categoria criada com sucesso.' })
      setNewCatName('')
      setCatDialogOpen(false)
      fetchCategories()
    } catch (e) {
      toast({ title: 'Erro ao criar categoria', variant: 'destructive' })
    }
  }

  const handleDeleteCategory = async (id: string) => {
    if (
      !confirm(
        'Deseja realmente excluir esta categoria? Os usuários vinculados poderão perder acesso.',
      )
    )
      return
    try {
      await pb.collection('categorias_usuario').delete(id)
      toast({ title: 'Categoria excluída' })
      fetchCategories()
    } catch (e) {
      toast({ title: 'Erro ao excluir', variant: 'destructive' })
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Matriz de Permissões</h1>
          <p className="text-muted-foreground text-sm">
            Gerencie as categorias de usuários e defina os níveis de acesso aos módulos.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Settings2 className="w-4 h-4" /> Categorias
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Gerenciar Categorias</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <form onSubmit={handleCreateCategory} className="flex gap-2">
                  <Input
                    required
                    placeholder="Nome da nova categoria"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                  />
                  <Button type="submit">Criar</Button>
                </form>
                <div className="border rounded-md divide-y">
                  {categories.map((c) => (
                    <div key={c.id} className="flex justify-between items-center p-3">
                      <span className="font-medium">{c.nome}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteCategory(c.id)}
                      >
                        <Trash className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  {categories.length === 0 && (
                    <div className="p-3 text-center text-sm text-muted-foreground">
                      Nenhuma categoria
                    </div>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button onClick={handleSave} disabled={loading}>
            Salvar Matriz
          </Button>
        </div>
      </div>

      {categories.length > 0 ? (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white border flex-wrap h-auto">
            {categories.map((cat) => (
              <TabsTrigger key={cat.id} value={cat.id} className="capitalize">
                {cat.nome}
              </TabsTrigger>
            ))}
          </TabsList>
          {categories.map((cat) => (
            <TabsContent
              key={cat.id}
              value={cat.id}
              className="bg-white p-4 border rounded-lg mt-4 overflow-x-auto"
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Módulo</TableHead>
                    {actions.map((a) => (
                      <TableHead key={a} className="text-center w-24">
                        {a}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {modules.map((mod) => (
                    <TableRow key={mod}>
                      <TableCell className="font-medium">{mod}</TableCell>
                      {actions.map((action) => (
                        <TableCell key={action} className="text-center">
                          <Checkbox
                            checked={matrix[cat.id]?.[mod]?.includes(action) || false}
                            onCheckedChange={(c) => handleToggle(cat.id, mod, action, !!c)}
                          />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <div className="text-center py-12 border rounded-lg bg-white">
          <p className="text-muted-foreground">
            Crie uma categoria primeiro para gerenciar permissões.
          </p>
        </div>
      )}
    </div>
  )
}
