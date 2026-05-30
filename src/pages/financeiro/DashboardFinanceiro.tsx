import { useMemo, useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { isBefore, isAfter, addDays, parseISO, isSameMonth } from 'date-fns'
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DollarSign, ArrowUpCircle, ArrowDownCircle, AlertCircle, Clock } from 'lucide-react'
import { getConversaoVendas } from '@/services/relatorios'

export function DashboardFinanceiro({ records }: { records: any[] }) {
  const [conversao, setConversao] = useState<any>(null)
  const [periodo, setPeriodo] = useState('30')

  useEffect(() => {
    getConversaoVendas().then(setConversao).catch(console.error)
  }, [])

  const stats = useMemo(() => {
    const hoje = new Date()
    let receitasMes = 0
    let despesasMes = 0
    let vencidas = 0
    let aVencer = 0

    records.forEach((r) => {
      const val = r.valor || 0
      const vencimento = parseISO(r.data_vencimento)

      if (r.status === 'pago') {
        const pag = r.data_pagamento ? parseISO(r.data_pagamento) : vencimento
        if (isSameMonth(pag, hoje)) {
          if (r.tipo === 'receita') receitasMes += val
          else despesasMes += val
        }
      } else if (r.status === 'pendente') {
        if (isBefore(vencimento, hoje)) vencidas++
        else if (isBefore(vencimento, addDays(hoje, 7))) aVencer++
      } else if (r.status === 'atrasado') {
        vencidas++
      }
    })

    const saldoTotal = records.reduce((acc, r) => {
      if (r.status === 'pago') return acc + (r.tipo === 'receita' ? r.valor : -r.valor)
      return acc
    }, 0)

    return { saldoTotal, receitasMes, despesasMes, vencidas, aVencer }
  }, [records])

  const chartData = useMemo(() => {
    const limit = addDays(new Date(), -parseInt(periodo))
    const grouped: Record<string, number> = {}

    records.forEach((r) => {
      if (r.status === 'pago') {
        const d = (r.data_pagamento || r.data_vencimento).split(' ')[0]
        if (!grouped[d]) grouped[d] = 0
        grouped[d] += r.tipo === 'receita' ? r.valor : -r.valor
      }
    })

    let currentBalance = 0
    return Object.keys(grouped)
      .sort()
      .map((date) => {
        currentBalance += grouped[date]
        return { date, balance: currentBalance }
      })
      .filter((item) => isAfter(parseISO(item.date), limit))
  }, [records, periodo])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Saldo Total</CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {stats.saldoTotal.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Receitas (Mês)</CardTitle>
            <ArrowUpCircle className="w-4 h-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              R$ {stats.receitasMes.toFixed(2)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Despesas (Mês)</CardTitle>
            <ArrowDownCircle className="w-4 h-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-600">
              R$ {stats.despesasMes.toFixed(2)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Contas Vencidas</CardTitle>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-600">{stats.vencidas}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">A Vencer (7 dias)</CardTitle>
            <Clock className="w-4 h-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.aVencer}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Fluxo de Caixa</CardTitle>
            <Select value={periodo} onValueChange={setPeriodo}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">Últimos 30 dias</SelectItem>
                <SelectItem value="90">Últimos 90 dias</SelectItem>
                <SelectItem value="365">1 Ano</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ balance: { label: 'Saldo (R$)', color: 'hsl(var(--primary))' } }}
              className="h-[300px] w-full"
            >
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="balance"
                  stroke="var(--color-balance)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Conversão de Vendas</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total de Propostas</span>
              <span className="font-medium">{conversao?.total_propostas || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Propostas Aceitas</span>
              <span className="font-medium text-emerald-600">
                {conversao?.propostas_aceitas || 0}
              </span>
            </div>
            <div className="mt-4 pt-4 border-t flex flex-col items-center justify-center h-full">
              <div className="text-4xl font-bold text-primary">
                {conversao?.taxa_conversao ? conversao.taxa_conversao.toFixed(1) : 0}%
              </div>
              <span className="text-sm text-muted-foreground">Taxa de Conversão</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
