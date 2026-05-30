import pb from '@/lib/pocketbase/client'

export interface IntegracaoConfig {
  id: string
  tipo: 'whatsapp' | 'google_calendar' | 'cep_api'
  api_key: string
  api_secret: string
  access_token: string
  refresh_token: string
  webhook_url: string
  status: 'ativo' | 'inativo' | 'erro'
  ultimo_teste: string
  erro_mensagem: string
}

export const getIntegracoes = () =>
  pb.collection('integracao_config').getFullList<IntegracaoConfig>({ sort: 'tipo' })
export const updateIntegracao = (id: string, data: Partial<IntegracaoConfig>) =>
  pb.collection('integracao_config').update<IntegracaoConfig>(id, data)
export const testarWhatsApp = (telefone: string) =>
  pb.send('/backend/v1/integracoes/whatsapp/test', {
    method: 'POST',
    body: JSON.stringify({ telefone }),
    headers: { 'Content-Type': 'application/json' },
  })
export const testarGoogle = () => pb.send('/backend/v1/integracoes/google/test', { method: 'POST' })
export const testarCEP = () => pb.send('/backend/v1/integracoes/cep/01001000', { method: 'GET' })
