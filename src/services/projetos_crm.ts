import pb from '@/lib/pocketbase/client'

export interface ProjetoCrm {
  id: string
  ordem_servico_id: string
  titulo: string
  descricao?: string
  responsavel_id: string
  status: 'backlog' | 'planejamento' | 'em_andamento' | 'aguardando_cliente' | 'concluido'
  prioridade: 'baixa' | 'media' | 'alta' | 'critica'
  data_vencimento?: string
  data_conclusao?: string
  documentos?: string[]
  anotacoes?: string
  created_by?: string
  created: string
  updated: string
  expand?: any
}

export const getProjetos = async (filter?: string) => {
  const params = new URLSearchParams()
  if (filter) params.append('filter', filter)
  return pb.send<ProjetoCrm[]>(`/backend/v1/projetos-crm?${params.toString()}`, { method: 'GET' })
}

export const getProjeto = async (id: string) =>
  pb.send<ProjetoCrm>(`/backend/v1/projetos-crm/${id}`, { method: 'GET' })

export const createProjeto = async (data: FormData | Partial<ProjetoCrm>) => {
  const isFormData = data instanceof FormData
  const options: any = {
    method: 'POST',
    body: isFormData ? data : JSON.stringify(data),
  }
  if (!isFormData) {
    options.headers = { 'Content-Type': 'application/json' }
  }
  return pb.send<ProjetoCrm>('/backend/v1/projetos-crm', options)
}

export const updateProjeto = async (id: string, data: Partial<ProjetoCrm>) => {
  return pb.send<ProjetoCrm>(`/backend/v1/projetos-crm/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  })
}

export const updateProjetoStatus = async (id: string, status: string) => {
  return pb.send<ProjetoCrm>(`/backend/v1/projetos-crm/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
    headers: { 'Content-Type': 'application/json' },
  })
}

export const deleteProjeto = async (id: string) =>
  pb.send(`/backend/v1/projetos-crm/${id}`, { method: 'DELETE' })
