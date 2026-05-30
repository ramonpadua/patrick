import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import pb from '@/lib/pocketbase/client'
import { updateSubcadastro, deleteSubcadastro } from '@/services/subcadastros'
import { SubcadastroFormSheet } from '@/components/SubcadastroFormSheet'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { ArrowLeft, MapPin, Edit, Trash2, Hash, Maximize, Landmark } from 'lucide-react'
import { maskCEP } from '@/utils/masks'
import { toast } from 'sonner'
import { useRealtime } from '@/hooks/use-realtime'

export default function SubcadastroDetail() {
  const { id, subId } = useParams<{ id: string; subId: string }>()
  const navigate = useNavigate()
  const [subcadastro, setSubcadastro] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const fetchData = async () => {
    if (!subId) return
    try {
      const data = await pb.collection('subcadastros').getOne(subId)
      setSubcadastro(data)
    } catch (error) {
      toast.error('Erro ao carregar dados do subcadastro')
      navigate(`/clientes/${id}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [subId])

  useRealtime('subcadastros', (e) => {
    if (e.record.id === subId) fetchData()
  })

  const handleSubSubmit = async (data: any) => {
    try {
      await updateSubcadastro(subId as string, data)
      setIsFormOpen(false)
    } catch (error) {
      toast.error('Erro ao atualizar subcadastro')
    }
  }

  const handleDelete = async () => {
    try {
      await deleteSubcadastro(subId as string)
      toast.success('Subcadastro removido')
      navigate(`/clientes/${id}`)
    } catch (error) {
      toast.error('Erro ao remover subcadastro')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto pb-12">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!subcadastro) return null

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <Button
        variant="ghost"
        onClick={() => navigate(`/clientes/${id}`)}
        className="-ml-4 text-muted-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o Cliente
      </Button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight">{subcadastro.descricao}</h1>
            <Badge variant="outline" className="capitalize">
              {subcadastro.tipo.replace('_', ' ')}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsFormOpen(true)} className="bg-slate-900">
            <Edit className="mr-2 h-4 w-4" /> Editar
          </Button>
          <Button
            variant="outline"
            className="text-rose-500 hover:text-rose-600 hover:bg-rose-50"
            onClick={() => setDeleteConfirm(true)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
        <Card className="shadow-sm border-0 ring-1 ring-border md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Detalhes da Propriedade / Obra</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
            <div>
              <span className="text-muted-foreground block text-xs mb-1 flex items-center gap-1">
                <Landmark className="h-3 w-3" /> Tipo
              </span>
              <p className="font-medium capitalize">{subcadastro.tipo.replace('_', ' ')}</p>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs mb-1 flex items-center gap-1">
                <Maximize className="h-3 w-3" /> Área
              </span>
              <p>{subcadastro.area_m2 ? `${subcadastro.area_m2} m²` : '-'}</p>
            </div>
            {subcadastro.tipo === 'imóvel_rural' && (
              <>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1 flex items-center gap-1">
                    <Hash className="h-3 w-3" /> Matrícula/Transcrição
                  </span>
                  <p>{subcadastro.matricula_ou_transcricao || '-'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1 flex items-center gap-1">
                    <Hash className="h-3 w-3" /> IPTU/INCRA
                  </span>
                  <p>{subcadastro.iptu_incra || '-'}</p>
                </div>
              </>
            )}
            {subcadastro.cns && (
              <div>
                <span className="text-muted-foreground block text-xs mb-1 flex items-center gap-1">
                  <Hash className="h-3 w-3" /> CNS
                </span>
                <p>{subcadastro.cns}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm border-0 ring-1 ring-border md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Endereço e Localização</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p>
                  {subcadastro.endereco || 'Endereço não informado'}
                  {subcadastro.numero ? `, ${subcadastro.numero}` : ''}
                  {subcadastro.complemento ? ` - ${subcadastro.complemento}` : ''}
                </p>
                {(subcadastro.bairro || subcadastro.distrito) && (
                  <p>{[subcadastro.bairro, subcadastro.distrito].filter(Boolean).join(' / ')}</p>
                )}
                {(subcadastro.cidade || subcadastro.localidade) && (
                  <p>
                    {[subcadastro.cidade, subcadastro.localidade].filter(Boolean).join(' / ')}
                    {subcadastro.estado ? ` - ${subcadastro.estado}` : ''}
                  </p>
                )}
                {subcadastro.cep && <p className="mt-1">CEP: {maskCEP(subcadastro.cep)}</p>}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <SubcadastroFormSheet
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialData={subcadastro}
        onSubmit={handleSubSubmit}
      />

      <AlertDialog open={deleteConfirm} onOpenChange={setDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir subcadastro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O registro será removido permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-rose-600 hover:bg-rose-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
