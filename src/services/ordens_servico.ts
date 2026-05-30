import pb from '@/lib/pocketbase/client'

export interface OrdemServico {
  id: string
  numero_controle: string
  contrato_id: string
  cliente_id: string
  servicos_ids: string[]
  responsaveis_ids: string[]
  status: 'planejamento' | 'em_execucao' | 'concluida' | 'cancelada'
  data_inicio_previsto?: string
  data_fim_previsto?: string
  data_inicio_real?: string
  data_fim_real?: string
  created_by?: string
  created: string
  updated: string
  expand?: any
}

export const getOrdensServico = async (
  page = 1,
  perPage = 30,
  filter = '',
  expand = 'cliente_id,contrato_id,servicos_ids,responsaveis_ids,created_by',
) => {
  const params = new URLSearchParams()
  params.set('page', page.toString())
  params.set('perPage', perPage.toString())
  if (filter) params.set('filter', filter)
  if (expand) params.set('expand', expand)

  return pb.send(`/backend/v1/ordens-servico?${params.toString()}`, { method: 'GET' })
}

export const getOrdemServico = async (id: string) => {
  return pb.collection('ordens_servico').getOne<OrdemServico>(id, {
    expand: 'cliente_id,contrato_id,servicos_ids,responsaveis_ids,created_by',
  })
}

export const createOrdemServico = async (data: Partial<OrdemServico>) => {
  return pb.send(`/backend/v1/ordens-servico`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  })
}

export const updateOrdemServico = async (id: string, data: Partial<OrdemServico>) => {
  return pb.send(`/backend/v1/ordens-servico/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  })
}

export const iniciarOrdemServico = async (id: string) => {
  return pb.send(`/backend/v1/ordens-servico/${id}/iniciar`, { method: 'PATCH' })
}

export const concluirOrdemServico = async (id: string) => {
  return pb.send(`/backend/v1/ordens-servico/${id}/concluir`, { method: 'PATCH' })
}
