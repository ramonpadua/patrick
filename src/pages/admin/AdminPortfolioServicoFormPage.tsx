import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useToast } from '@/hooks/use-toast'

export default function AdminPortfolioServicoFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [categorias, setCategorias] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    nome: '',
    categoria_id: '',
    descricao: '',
    ativo: 'true',
    tipo_precificacao: 'valor_padrao',
    valor_padrao: '',
    custo_base: '',
    margem_lucro: '',
  })

  useEffect(() => {
    pb.collection('categoria_servico').getFullList({ sort: 'ordem' }).then(setCategorias)

    if (id) {
      pb.collection('servicos')
        .getOne(id)
        .then((record) => {
          setFormData({
            nome: record.nome || '',
            categoria_id: record.categoria_id || '',
            descricao: record.descricao || '',
            ativo: record.ativo !== false ? 'true' : 'false',
            tipo_precificacao: record.tipo_precificacao || 'valor_padrao',
            valor_padrao: record.valor_padrao?.toString() || '',
            custo_base: record.custo_base?.toString() || '',
            margem_lucro: record.margem_lucro?.toString() || '',
          })
        })
    }
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const selectedCategoria = categorias.find((c) => c.id === formData.categoria_id)
      const mapCategoriaLegacy = (nome: string) => {
        const n = nome.toLowerCase()
        if (n.includes('projeto')) return 'projeto'
        if (n.includes('obra')) return 'obra'
        if (n.includes('consultoria')) return 'consultoria'
        if (n.includes('topografia')) return 'topografia'
        if (n.includes('regularização') || n.includes('regularizacao')) return 'regularização'
        if (n.includes('laudo')) return 'laudos'
        if (n.includes('perícia') || n.includes('pericia')) return 'perícia'
        return 'consultoria' // default fallback
      }

      const payload = {
        nome: formData.nome,
        categoria_id: formData.categoria_id,
        categoria: mapCategoriaLegacy(selectedCategoria?.nome || ''),
        descricao: formData.descricao,
        ativo: formData.ativo === 'true',
        tipo_precificacao: formData.tipo_precificacao,
        valor_padrao:
          formData.tipo_precificacao === 'valor_padrao' ? Number(formData.valor_padrao) : 0,
        custo_base: formData.tipo_precificacao === 'dinamica' ? Number(formData.custo_base) : 0,
        margem_lucro: formData.tipo_precificacao === 'dinamica' ? Number(formData.margem_lucro) : 0,
      }

      if (!payload.categoria_id) throw new Error('A categoria do serviço é obrigatória.')

      if (id) {
        await pb.collection('servicos').update(id, payload)
        toast({ title: 'Serviço atualizado com sucesso' })
      } else {
        await pb.collection('servicos').create(payload)
        toast({ title: 'Serviço criado com sucesso' })
      }
      navigate('/admin/portfolio-servicos')
    } catch (err: any) {
      toast({ title: 'Erro ao salvar', description: err.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">
          {id ? 'Editar Serviço' : 'Criar Novo Serviço'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-card border rounded-lg p-6 space-y-6">
          <h2 className="text-lg font-semibold border-b pb-2">Informações Básicas</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Nome do Serviço *</Label>
              <Input
                required
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Categoria *</Label>
              <Select
                required
                value={formData.categoria_id}
                onValueChange={(v) => setFormData({ ...formData, categoria_id: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Descrição</Label>
            <Textarea
              rows={3}
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
            />
          </div>

          <div className="space-y-3">
            <Label>Status</Label>
            <RadioGroup
              value={formData.ativo}
              onValueChange={(v) => setFormData({ ...formData, ativo: v })}
              className="flex items-center gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="true" id="ativo" />
                <Label htmlFor="ativo" className="cursor-pointer">
                  Ativo
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="false" id="inativo" />
                <Label htmlFor="inativo" className="cursor-pointer">
                  Inativo
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        <div className="bg-card border rounded-lg p-6 space-y-6">
          <h2 className="text-lg font-semibold border-b pb-2">Tipo de Precificação</h2>

          <RadioGroup
            value={formData.tipo_precificacao}
            onValueChange={(v) => setFormData({ ...formData, tipo_precificacao: v })}
            className="flex flex-col gap-4 mb-6"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="valor_padrao" id="valor_padrao" />
              <Label htmlFor="valor_padrao" className="cursor-pointer font-medium">
                Valor Padrão (Preço Fixo)
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="dinamica" id="dinamica" />
              <Label htmlFor="dinamica" className="cursor-pointer font-medium">
                Precificação Dinâmica (Custo + Margem)
              </Label>
            </div>
          </RadioGroup>

          <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-md border">
            {formData.tipo_precificacao === 'valor_padrao' ? (
              <div className="space-y-2 max-w-sm">
                <Label>Valor Padrão (R$) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={formData.valor_padrao}
                  onChange={(e) => setFormData({ ...formData, valor_padrao: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  O preço final será exatamente este valor estipulado.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Custo Base (R$) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.custo_base}
                    onChange={(e) => setFormData({ ...formData, custo_base: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Margem de Lucro (%) *</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    value={formData.margem_lucro}
                    onChange={(e) => setFormData({ ...formData, margem_lucro: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2 pt-2 border-t text-sm font-medium">
                  Valor Final Projetado:{' '}
                  <span className="text-emerald-600">
                    {(
                      (Number(formData.custo_base) || 0) *
                      (1 + (Number(formData.margem_lucro) || 0) / 100)
                    ).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            <Save className="w-4 h-4 mr-2" /> Salvar Serviço
          </Button>
        </div>
      </form>
    </div>
  )
}
