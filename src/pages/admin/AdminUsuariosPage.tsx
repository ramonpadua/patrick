import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import {
  getAdminUsuarios,
  createAdminUsuario,
  updateAdminUsuario,
  resetAdminUsuarioPassword,
  deleteAdminUsuario,
} from '@/services/admin'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import { maskCPF, unmask } from '@/utils/masks'
import { Badge } from '@/components/ui/badge'
import { Trash, Key, Edit, Plus } from 'lucide-react'

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

export default function AdminUsuariosPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [users, setUsers] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any>(null)

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    cpf: '',
    cargo: 'operacional',
    categoria_id: '',
    ativo: true,
    password: '',
  })
  const [newPassword, setNewPassword] = useState('')

  const fetchData = async () => {
    if (user?.cargo !== 'administrador') return
    try {
      const cats = await pb.collection('categorias_usuario').getFullList()
      setCategories(cats)
      const data = await getAdminUsuarios()
      setUsers(data)
    } catch (e) {
      toast({
        title: 'Erro ao carregar dados',
        description: getErrorMessage(e),
        variant: 'destructive',
      })
    }
  }

  useEffect(() => {
    fetchData()
  }, [user?.cargo])

  if (user?.cargo !== 'administrador') return <Navigate to="/admin/configuracoes" replace />

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { ...formData, cpf: unmask(formData.cpf) }
      if (!selectedUser && !passwordRegex.test(payload.password)) {
        throw new Error('A senha não atende aos requisitos mínimos de segurança.')
      }
      if (selectedUser) {
        await updateAdminUsuario(selectedUser.id, payload)
        toast({ title: 'Usuário atualizado com sucesso' })
      } else {
        await createAdminUsuario(payload)
        toast({ title: 'Usuário criado com sucesso' })
      }
      setOpen(false)
      fetchData()
    } catch (err) {
      toast({ title: 'Erro', description: getErrorMessage(err), variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (!passwordRegex.test(newPassword))
        throw new Error('A senha não atende aos requisitos mínimos.')
      await resetAdminUsuarioPassword(selectedUser.id, newPassword)
      toast({ title: 'Senha redefinida com sucesso' })
      setResetOpen(false)
    } catch (err) {
      toast({ title: 'Erro', description: getErrorMessage(err), variant: 'destructive' })
    }
  }

  const handleDelete = async () => {
    try {
      await deleteAdminUsuario(selectedUser.id)
      toast({ title: 'Usuário removido com sucesso' })
      setDeleteOpen(false)
      fetchData()
    } catch (err) {
      toast({ title: 'Erro', description: getErrorMessage(err), variant: 'destructive' })
    }
  }

  const openForm = (u?: any) => {
    setSelectedUser(u || null)
    setFormData(
      u
        ? { ...u, password: '' }
        : {
            nome: '',
            email: '',
            telefone: '',
            cpf: '',
            cargo: 'operacional',
            categoria_id: categories.length > 0 ? categories[0].id : '',
            ativo: true,
            password: '',
          },
    )
    setOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Usuários</h1>
          <p className="text-muted-foreground text-sm">Crie e gerencie os usuários do sistema.</p>
        </div>
        <Button onClick={() => openForm()} className="gap-2">
          <Plus className="w-4 h-4" /> Novo Usuário
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>CPF</TableHead>
              <TableHead>Categoria / Cargo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => {
              const cat = categories.find((c) => c.id === u.categoria_id)
              return (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.nome || u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{maskCPF(u.cpf || '')}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">{cat?.nome || '-'}</span>
                      <span className="text-xs text-muted-foreground capitalize">
                        {u.cargo?.replace('_', ' ')}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={u.ativo ? 'default' : 'secondary'}>
                      {u.ativo ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => openForm(u)}
                      title="Editar"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        setSelectedUser(u)
                        setResetOpen(true)
                        setNewPassword('')
                      }}
                      title="Redefinir Senha"
                    >
                      <Key className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => {
                        setSelectedUser(u)
                        setDeleteOpen(true)
                      }}
                      title="Excluir"
                    >
                      <Trash className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedUser ? 'Editar Usuário' : 'Novo Usuário'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label>Nome</Label>
                <Input
                  required
                  value={formData.nome || formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                />
              </div>
              <div className="space-y-2 col-span-2 sm:col-span-1">
                <Label>Email</Label>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2 col-span-2 sm:col-span-1">
                <Label>CPF</Label>
                <Input
                  required
                  value={maskCPF(formData.cpf)}
                  onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                />
              </div>
              <div className="space-y-2 col-span-2 sm:col-span-1">
                <Label>Nível do Sistema (Cargo)</Label>
                <Select
                  value={formData.cargo}
                  onValueChange={(v) => setFormData({ ...formData, cargo: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="administrador">Administrador</SelectItem>
                    <SelectItem value="operacional">Operacional</SelectItem>
                    <SelectItem value="financeiro">Financeiro</SelectItem>
                    <SelectItem value="gerente_projeto">Gerente de Projeto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 col-span-2 sm:col-span-1">
                <Label>Categoria de Permissões</Label>
                <Select
                  value={formData.categoria_id}
                  onValueChange={(v) => setFormData({ ...formData, categoria_id: v })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {!selectedUser && (
              <div className="space-y-2">
                <Label>Senha (Mín. 8 chars, 1 Maiúscula, 1 Minúscula, 1 Número, 1 Especial)</Label>
                <Input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            )}
            <div className="flex items-center space-x-2 pt-2">
              <Switch
                checked={formData.ativo}
                onCheckedChange={(c) => setFormData({ ...formData, ativo: c })}
              />
              <Label>Usuário Ativo no Sistema</Label>
            </div>
            <Button type="submit" disabled={loading} className="w-full mt-4">
              Salvar Usuário
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Redefinir Senha</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-2">
              <Label>Nova Senha</Label>
              <Input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Redefinir
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Usuário</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o usuário{' '}
              <strong>{selectedUser?.nome || selectedUser?.name}</strong>? Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
