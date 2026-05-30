import pb from '@/lib/pocketbase/client'

export interface SimulacaoPayload {
  custos: { id: string; qtde: number }[]
  fatores_niveis: string[]
  margem_id: string
  impostos_ids: string[]
}

export interface SimulacaoResponse {
  custo_base: number
  multiplicador_total: number
  subtotal_apos_fatores: number
  valor_margem: number
  valor_impostos: number
  preco_final: number
  breakdown: {
    tipo: string
    nome: string
    valor?: number
    multiplicador?: number
  }[]
}

export const simularPreco = async (data: SimulacaoPayload): Promise<SimulacaoResponse> => {
  return pb.send('/backend/v1/configuracoes/simular-preco', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
