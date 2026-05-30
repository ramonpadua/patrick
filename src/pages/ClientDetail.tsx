import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { updateCliente } from '@/services/clientes'
import {
  getSubcadastrosByCliente,
  createSubcadastro,
  updateSubcadastro,
  deleteSubcadastro,
} from '@/services/subcadastros'
import pb from '@/lib/pocketbase/client'
import { useRealtime } from '@/hooks/use-realtime'
import { SubcadastroFormSheet } from '@/components/SubcadastroFormSheet'
import { ClientFormSheet } from '@/components/ClientFormSheet'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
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
import { ArrowLeft, MapPin, Mail, Phone, Calendar, Plus, Edit, Trash2 } from 'lucide-react'
import { maskCPF, maskCNPJ, maskPhone, maskCEP } from '@/utils/masks'
import { toast } from 'sonner'

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [client, setClient] = useState<any>(null)
  const [subcadastros, setSubcadastros] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isClientFormOpen, setIsClientFormOpen] = useState(false)
  const [selectedSub, setSelectedSub] = useState<any>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const fetchData = async () => {
    if (!id) return
    try {
      const [clientData, subsData] = await Promise.all([
        pb
          .collection('clientes')
          .getOne(id, { expand: 'representante_legal_id,pessoa_contato_id,created_by,updated_by' }),
        getSubcadastrosByCliente(id),
      ])
      setClient(clientData)
      setSubcadastros(subsData)
    } catch (error) {
      toast.error('Erro ao carregar dados do cliente')
      navigate('/clientes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id])

  useRealtime('clientes', (e) => {
    if (e.record.id === id) fetchData()
  })
  useRealtime('subcadastros', () => {
    fetchData()
  })

  const handleClientSubmit = async (data: any) => {
    try {
      await updateCliente(id as string, data)
      setIsClientFormOpen(false)
    } catch (error) {
      toast.error('Erro ao atualizar cliente')
    }
  }

  const handleSubSubmit = async (data: any) => {
    if (selectedSub) {
      await updateSubcadastro(selectedSub.id, data)
    } else {
      await createSubcadastro({ ...data, cliente_id: id })
    }
  }

  const handleDeleteSub = async () => {
    if (!deleteConfirm) return
    try {
      await deleteSubcadastro(deleteConfirm)
      toast.success('Subcadastro removido')
    } catch (error) {
      toast.error('Erro ao remover subcadastro')
    } finally {
      setDeleteConfirm(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!client) return null

  const repLegal = client.expand?.representante_legal_id
  const pessoaContato = client.expand?.pessoa_contato_id

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <Button
        variant="ghost"
        onClick={() => navigate('/clientes')}
        className="-ml-4 text-muted-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
      </Button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight">{client.nome}</h1>
            <Badge variant="secondary" className="font-mono">
              #{client.codigo_cliente ? String(client.codigo_cliente).padStart(4, '0') : 'S/N'}
            </Badge>
            <Badge variant="outline">{client.tipo}</Badge>
            <Badge className={client.status === 'ativo' ? 'bg-emerald-500' : 'bg-slate-500'}>
              {client.status}
            </Badge>
          </div>
          <p className="text-muted-foreground flex items-center gap-2">
            {client.tipo === 'PF' ? maskCPF(client.cpf_cnpj) : maskCNPJ(client.cpf_cnpj)}
          </p>
        </div>
        <Button onClick={() => setIsClientFormOpen(true)} className="bg-slate-900">
          <Edit className="mr-2 h-4 w-4" /> Editar
        </Button>
      </div>

      <Tabs defaultValue="geral" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="geral">Informações Gerais</TabsTrigger>
          <TabsTrigger value="subcadastros">Subcadastros</TabsTrigger>
        </TabsList>

        <TabsContent value="geral" className="mt-6 space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-sm border-0 ring-1 ring-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Contato</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />{' '}
                  {client.email || 'Não informado'}
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />{' '}
                  {client.telefone ? maskPhone(client.telefone) : 'Não informado'}
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" /> Cadastrado em{' '}
                  {new Date(client.created).toLocaleDateString('pt-BR')}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-0 ring-1 ring-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Endereço Principal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p>
                      {client.endereco || 'Endereço não informado'}
                      {client.numero ? `, ${client.numero}` : ''}
                    </p>
                    {client.complemento && <p>{client.complemento}</p>}
                    {client.bairro && (
                      <p>
                        {client.bairro} - {client.cidade}/{client.estado}
                      </p>
                    )}
                    {client.cep && <p>CEP: {maskCEP(client.cep)}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {client.tipo === 'PJ' && repLegal && (
              <Card className="shadow-sm border-0 ring-1 ring-border md:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Representante Legal</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">Nome</span>
                    <p className="font-medium">{repLegal.nome}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">Cargo</span>
                    <p>{repLegal.cargo || '-'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">E-mail</span>
                    <p>{repLegal.email || '-'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">CPF</span>
                    <p>{repLegal.cpf ? maskCPF(repLegal.cpf) : '-'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">RG</span>
                    <p>{repLegal.rg || '-'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">Telefone</span>
                    <p>{repLegal.telefone ? maskPhone(repLegal.telefone) : '-'}</p>
                  </div>
                  <div className="md:col-span-2 lg:col-span-3">
                    <span className="text-muted-foreground block text-xs mb-1">Endereço</span>
                    <p>
                      {repLegal.endereco}
                      {repLegal.numero ? `, ${repLegal.numero}` : ''}
                      {repLegal.complemento ? ` - ${repLegal.complemento}` : ''}
                    </p>
                    <p>
                      {repLegal.bairro ? `${repLegal.bairro} - ` : ''}
                      {repLegal.cidade ? `${repLegal.cidade}/${repLegal.estado}` : ''}
                    </p>
                    <p>{repLegal.cep ? `CEP: ${maskCEP(repLegal.cep)}` : ''}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {client.tipo === 'PJ' && pessoaContato && (
              <Card className="shadow-sm border-0 ring-1 ring-border md:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Pessoa de Contato</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">Nome</span>
                    <p className="font-medium">{pessoaContato.nome}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">Cargo</span>
                    <p>{pessoaContato.cargo || '-'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">Telefone</span>
                    <p>{pessoaContato.telefone ? maskPhone(pessoaContato.telefone) : '-'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">E-mail</span>
                    <p>{pessoaContato.email || '-'}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="shadow-sm border-0 ring-1 ring-border md:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Informações de Registro/Auditoria</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 text-sm">
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">
                    Código do Cliente
                  </span>
                  <p className="font-medium font-mono">
                    {client.codigo_cliente ? String(client.codigo_cliente).padStart(4, '0') : '-'}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Data de Criação</span>
                  <p>{new Date(client.created).toLocaleString('pt-BR')}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">
                    Última Atualização
                  </span>
                  <p>{new Date(client.updated).toLocaleString('pt-BR')}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Criado por</span>
                  <p>{client.expand?.created_by?.name || '-'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Atualizado por</span>
                  <p>{client.expand?.updated_by?.name || '-'}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="subcadastros" className="mt-6 animate-fade-in">
          <Card className="shadow-sm border-0 ring-1 ring-border">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
              <CardTitle className="text-lg">Imóveis, Obras e Empreendimentos</CardTitle>
              <Button
                size="sm"
                onClick={() => {
                  setSelectedSub(null)
                  setIsFormOpen(true)
                }}
                className="bg-slate-900"
              >
                <Plus className="mr-2 h-4 w-4" /> Adicionar
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="pl-6">Tipo</TableHead>
                    <TableHead>Nome/Descrição</TableHead>
                    <TableHead>Endereço</TableHead>
                    <TableHead>Área (m²)</TableHead>
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subcadastros.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        Nenhum subcadastro registrado.
                      </TableCell>
                    </TableRow>
                  ) : (
                    subcadastros.map((sub) => (
                      <TableRow key={sub.id}>
                        <TableCell className="pl-6">
                          <Link to={`/clientes/${id}/subcadastros/${sub.id}`}>
                            <Badge
                              variant="secondary"
                              className="capitalize cursor-pointer hover:bg-slate-200"
                            >
                              {sub.tipo.replace('_', ' ')}
                            </Badge>
                          </Link>
                        </TableCell>
                        <TableCell className="font-medium">
                          <Link
                            to={`/clientes/${id}/subcadastros/${sub.id}`}
                            className="text-primary hover:underline"
                          >
                            {sub.descricao}
                          </Link>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground truncate max-w-[250px]">
                          {sub.endereco}
                          {sub.numero ? `, ${sub.numero}` : ''}
                          {sub.complemento ? ` - ${sub.complemento}` : ''}
                          {sub.bairro ? `, ${sub.bairro}` : ''}
                          {sub.localidade
                            ? ` - ${sub.localidade}`
                            : sub.cidade
                              ? ` - ${sub.cidade}`
                              : ''}
                        </TableCell>
                        <TableCell>{sub.area_m2 || '-'}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedSub(sub)
                                setIsFormOpen(true)
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-rose-500"
                              onClick={() => setDeleteConfirm(sub.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <SubcadastroFormSheet
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialData={selectedSub}
        onSubmit={handleSubSubmit}
      />

      {isClientFormOpen && (
        <ClientFormSheet
          open={isClientFormOpen}
          onOpenChange={setIsClientFormOpen}
          initialData={client}
          onSubmit={handleClientSubmit}
        />
      )}

      <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir subcadastro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O registro será removido permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSub} className="bg-rose-600 hover:bg-rose-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
