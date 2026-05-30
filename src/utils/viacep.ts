import pb from '@/lib/pocketbase/client'

export interface ViaCEPResponse {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  erro?: boolean
}

export const fetchCEP = async (cep: string): Promise<ViaCEPResponse | null> => {
  const cleanCEP = cep.replace(/\D/g, '')
  if (cleanCEP.length !== 8) return null

  try {
    const data = await pb.send(`/backend/v1/integracoes/cep/${cleanCEP}`, { method: 'GET' })
    return data
  } catch (error) {
    console.error('Error fetching CEP:', error)
    return null
  }
}
