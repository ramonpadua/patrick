import { useState, useEffect } from 'react'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2, Upload } from 'lucide-react'

export default function TabAparencia() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [configs, setConfigs] = useState<Record<string, any>>({})

  const [primaryColor, setPrimaryColor] = useState('#0f172a')
  const [borderRadius, setBorderRadius] = useState('0.5rem')
  const [logoUrl, setLogoUrl] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)

  const fetchConfigs = async () => {
    try {
      const records = await pb
        .collection('configuracao_sistema')
        .getFullList({ filter: 'categoria="aparencia"' })
      const map: Record<string, any> = {}
      records.forEach((r) => (map[r.chave] = r))
      setConfigs(map)

      if (map['cor_primaria']) setPrimaryColor(map['cor_primaria'].valor || '#0f172a')
      if (map['border_radius']) setBorderRadius(map['border_radius'].valor || '0.5rem')
      if (map['logo_sistema']?.arquivo)
        setLogoUrl(pb.files.getURL(map['logo_sistema'], map['logo_sistema'].arquivo))
    } catch {
      /* intentionally ignored */
    }
  }

  useEffect(() => {
    fetchConfigs()
  }, [])

  const handleSave = async () => {
    setLoading(true)
    try {
      // Primary Color
      if (configs['cor_primaria']) {
        await pb
          .collection('configuracao_sistema')
          .update(configs['cor_primaria'].id, { valor: primaryColor })
      } else {
        await pb.collection('configuracao_sistema').create({
          chave: 'cor_primaria',
          valor: primaryColor,
          tipo: 'string',
          categoria: 'aparencia',
        })
      }

      // Border Radius
      if (configs['border_radius']) {
        await pb
          .collection('configuracao_sistema')
          .update(configs['border_radius'].id, { valor: borderRadius })
      } else {
        await pb.collection('configuracao_sistema').create({
          chave: 'border_radius',
          valor: borderRadius,
          tipo: 'string',
          categoria: 'aparencia',
        })
      }

      // Logo
      if (logoFile) {
        const formData = new FormData()
        formData.append('arquivo', logoFile)
        formData.append('chave', 'logo_sistema')
        formData.append('tipo', 'file')
        formData.append('categoria', 'aparencia')
        if (configs['logo_sistema']) {
          await pb.collection('configuracao_sistema').update(configs['logo_sistema'].id, formData)
        } else {
          await pb.collection('configuracao_sistema').create(formData)
        }
      }

      toast({
        title: 'Aparência atualizada',
        description: 'As configurações visuais foram salvas e aplicadas.',
      })
      setTimeout(() => window.location.reload(), 1000)
    } catch (err: any) {
      toast({ title: 'Erro ao salvar', description: err.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogoFile(e.target.files[0])
      setLogoUrl(URL.createObjectURL(e.target.files[0]))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aparência Global do Sistema</CardTitle>
        <CardDescription>
          Personalize cores, logomarca e estilos de componentes para todos os usuários.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <h3 className="font-medium text-lg">Logomarca</h3>
          <div className="flex items-center gap-6">
            <div className="w-32 h-32 border-2 border-dashed rounded-lg flex items-center justify-center bg-slate-50 dark:bg-slate-900 overflow-hidden relative">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="Logo Preview"
                  className="w-full h-full object-contain p-2"
                />
              ) : (
                <span className="text-muted-foreground text-sm">Sem logo</span>
              )}
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="logo"
                className="cursor-pointer inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 gap-2"
              >
                <Upload className="w-4 h-4" /> Enviar Nova Logomarca
              </Label>
              <Input
                id="logo"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <p className="text-xs text-muted-foreground">
                Formatos recomendados: PNG ou SVG com fundo transparente. Máx 2MB.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-medium text-lg">Cores e Estilos</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Cor Primária</Label>
              <div className="flex items-center gap-4">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-12 h-12 p-1 rounded border cursor-pointer"
                />
                <Input
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="font-mono w-32"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Usada em botões e elementos de destaque principais.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Arredondamento Padrão (Border Radius)</Label>
              <Select value={borderRadius} onValueChange={setBorderRadius}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0rem">Quadrado (0rem)</SelectItem>
                  <SelectItem value="0.3rem">Sutil (0.3rem)</SelectItem>
                  <SelectItem value="0.5rem">Padrão (0.5rem)</SelectItem>
                  <SelectItem value="0.75rem">Arredondado (0.75rem)</SelectItem>
                  <SelectItem value="1rem">Muito Arredondado (1rem)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="p-6 border rounded-lg bg-slate-50 dark:bg-slate-900 space-y-4">
          <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Preview dos Estilos
          </h4>
          <div className="flex gap-4 items-center flex-wrap">
            <Button style={{ backgroundColor: primaryColor, color: '#fff', borderRadius }}>
              Botão Primário
            </Button>
            <Button variant="outline" style={{ borderRadius }}>
              Botão Secundário
            </Button>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked
                readOnly
                className="w-4 h-4 rounded text-primary focus:ring-primary"
                style={{ accentColor: primaryColor }}
              />
              <Label>Checkbox Ativo</Label>
            </div>
          </div>
        </div>

        <Button onClick={handleSave} disabled={loading} className="w-full md:w-auto">
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Salvar Aparência Global
        </Button>
      </CardContent>
    </Card>
  )
}
