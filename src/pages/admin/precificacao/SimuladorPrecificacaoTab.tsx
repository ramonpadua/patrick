import { useState, useEffect } from 'react'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { simularPreco, SimulacaoResponse } from '@/services/precificacao'
import { PlusCircle, Trash2 } from 'lucide-react'

export default function SimuladorPrecificacaoTab() {
  const [data, setData] = useState<any>({
    custos: [],
    fatores: [],
    niveis: [],
    margens: [],
    impostos: [],
  })

  const [custos, setCustos] = useState<{ id: string; qtde: number }[]>([])
  const [fatoresSelecionados, setFatoresSelecionados] = useState<Record<string, string>>({})
  const [margem, setMargem] = useState('')
  const [impostos, setImpostos] = useState<string[]>([])
  const [resultado, setResultado] = useState<SimulacaoResponse | null>(null)

  useEffect(() => {
    Promise.all([
      pb
        .collection('custos_operacionais')
        .getFullList({ filter: 'ativo=true', sort: 'nome', expand: 'unidade_medida_id' }),
      pb.collection('fatores_multiplicacao').getFullList({ filter: 'ativo=true', sort: 'nome' }),
      pb.collection('niveis_fator').getFullList({ sort: 'multiplicador' }),
      pb.collection('margens_lucro').getFullList({ filter: 'ativo=true', sort: 'nome' }),
      pb.collection('impostos_taxas').getFullList({ filter: 'ativo=true', sort: 'nome' }),
    ]).then(([cs, fs, ns, ms, is]) =>
      setData({ custos: cs, fatores: fs, niveis: ns, margens: ms, impostos: is }),
    )
  }, [])

  const fatoresValidos = data.fatores.filter(
    (f: any) => data.niveis.filter((n: any) => n.fator_id === f.id).length >= 2,
  )

  const handleSimular = async () => {
    const res = await simularPreco({
      custos: custos.filter((c) => c.id && c.qtde > 0),
      fatores_niveis: Object.values(fatoresSelecionados).filter(Boolean),
      margem_id: margem,
      impostos_ids: impostos,
    })
    setResultado(res)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Parâmetros do Serviço</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-base">Custos Incorridos</Label>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCustos([...custos, { id: '', qtde: 1 }])}
              >
                <PlusCircle className="w-4 h-4 mr-2" /> Adicionar Custo
              </Button>
            </div>
            {custos.map((c, i) => (
              <div key={i} className="flex gap-2 items-center">
                <Select
                  value={c.id}
                  onValueChange={(v) => {
                    const n = [...custos]
                    n[i].id = v
                    setCustos(n)
                  }}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Selecione um custo..." />
                  </SelectTrigger>
                  <SelectContent>
                    {data.custos.map((co: any) => (
                      <SelectItem key={co.id} value={co.id}>
                        {co.nome} (R$ {co.valor}/{co.expand?.unidade_medida_id?.simbolo || 'un'})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  className="w-24"
                  value={c.qtde}
                  onChange={(e) => {
                    const n = [...custos]
                    n[i].qtde = parseFloat(e.target.value) || 0
                    setCustos(n)
                  }}
                  min="0.1"
                  step="0.1"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-500"
                  onClick={() => setCustos(custos.filter((_, idx) => idx !== i))}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
            {custos.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhum custo adicionado.</p>
            )}
          </div>

          <div className="space-y-3">
            <Label className="text-base">Fatores de Multiplicação</Label>
            {fatoresValidos.map((f: any) => (
              <div key={f.id} className="grid grid-cols-3 items-center gap-4">
                <Label className="text-right text-muted-foreground">{f.nome}</Label>
                <div className="col-span-2">
                  <Select
                    value={fatoresSelecionados[f.id] || ''}
                    onValueChange={(v) =>
                      setFatoresSelecionados({ ...fatoresSelecionados, [f.id]: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o nível..." />
                    </SelectTrigger>
                    <SelectContent>
                      {data.niveis
                        .filter((n: any) => n.fator_id === f.id)
                        .map((n: any) => (
                          <SelectItem key={n.id} value={n.id}>
                            {n.nome} (x{n.multiplicador})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <Label className="text-base">Margem e Impostos</Label>
            <Select value={margem} onValueChange={setMargem}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a margem..." />
              </SelectTrigger>
              <SelectContent>
                {data.margens.map((m: any) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.nome} ({m.porcentagem}%)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="space-y-2 mt-2 p-3 bg-slate-50 border rounded-md">
              <Label>Impostos e Taxas Aplicáveis</Label>
              {data.impostos.map((imp: any) => (
                <div key={imp.id} className="flex items-center gap-2 pt-1">
                  <Checkbox
                    checked={impostos.includes(imp.id)}
                    onCheckedChange={(c) =>
                      setImpostos(c ? [...impostos, imp.id] : impostos.filter((x) => x !== imp.id))
                    }
                  />
                  <Label className="font-normal cursor-pointer">
                    {imp.nome} ({imp.porcentagem}%)
                  </Label>
                </div>
              ))}
            </div>
          </div>
          <Button className="w-full h-12 text-lg" onClick={handleSimular}>
            Calcular Preço
          </Button>
        </CardContent>
      </Card>

      <Card className="shadow-sm bg-slate-900 text-slate-100 border-none">
        <CardHeader>
          <CardTitle className="text-emerald-400">Resultado da Simulação</CardTitle>
        </CardHeader>
        <CardContent>
          {!resultado ? (
            <div className="text-center py-12 text-slate-500">
              Configure os parâmetros e clique em Calcular para ver o resultado.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-slate-800 p-6 rounded-lg text-center">
                <div className="text-sm text-slate-400 mb-1">Preço Final Sugerido</div>
                <div className="text-4xl font-bold text-white">
                  R${' '}
                  {resultado.preco_final.toLocaleString('pt-BR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-emerald-400 border-b border-slate-700 pb-2">
                  Detalhamento (Breakdown)
                </h3>
                <div className="space-y-1 text-sm pt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Custo Base Total:</span>
                    <span>R$ {resultado.custo_base.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Multiplicador Fatores:</span>
                    <span>x {resultado.multiplicador_total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Subtotal c/ Fatores:</span>
                    <span>R$ {resultado.subtotal_apos_fatores.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Valor Margem:</span>
                    <span className="text-emerald-300">
                      + R$ {resultado.valor_margem.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total Impostos/Taxas:</span>
                    <span className="text-rose-400">
                      + R$ {resultado.valor_impostos.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-slate-300 border-b border-slate-700 pb-2">
                  Itens Aplicados
                </h3>
                <ul className="space-y-1 text-xs text-slate-400">
                  {resultado.breakdown.map((b, i) => (
                    <li key={i} className="flex justify-between">
                      <span>
                        [{b.tipo}] {b.nome}
                      </span>
                      <span className="text-slate-300">
                        {b.valor !== undefined ? `R$ ${b.valor.toFixed(2)}` : `x${b.multiplicador}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
