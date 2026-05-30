import pb from '@/lib/pocketbase/client'

export interface Evento {
  id: string
  titulo: string
  tipo: 'atendimento' | 'reuniao' | 'vistoria' | 'prazo_entrega' | 'prazo_pagamento'
  data_hora: string
  duracao_minutos: number
  responsavel_id: string
  cliente_id?: string
  vinculado_a?: 'crm_atendimento' | 'projeto' | 'financeiro' | 'administrativo'
  descricao?: string
  local?: string
  status: 'agendado' | 'concluido' | 'cancelado'
  notificacao_whatsapp: boolean
  notificacao_email: boolean
  google_calendar_event_id?: string
  created_by?: string
  expand?: any
}

export const getEventos = async (start: Date, end: Date) => {
  return pb.collection('eventos').getFullList<Evento>({
    filter: `data_hora >= "${start.toISOString().replace('T', ' ')}" && data_hora <= "${end.toISOString().replace('T', ' ')}"`,
    expand: 'responsavel_id,cliente_id',
    sort: 'data_hora',
  })
}

export const createEvento = async (data: Partial<Evento>) => {
  return pb.collection('eventos').create<Evento>(data)
}

export const updateEvento = async (id: string, data: Partial<Evento>) => {
  return pb.collection('eventos').update<Evento>(id, data)
}

export const deleteEvento = async (id: string) => {
  return pb.collection('eventos').update(id, { status: 'cancelado' })
}

export const sendEventoWhatsApp = async (id: string) => {
  return pb.send(`/backend/v1/eventos/${id}/send-whatsapp`, { method: 'POST' })
}

export const sendEventoEmail = async (id: string) => {
  return pb.send(`/backend/v1/eventos/${id}/send-email`, { method: 'POST' })
}
