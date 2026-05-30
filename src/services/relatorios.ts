import pb from '@/lib/pocketbase/client'

export const getRelatorioVendas = async (params?: { dataInicio?: string; dataFim?: string }) => {
  if (!pb.authStore.isValid) throw new Error('Não autorizado')
  try {
    return await pb.send('/backend/v1/relatorios/vendas', { method: 'GET', query: params })
  } catch (error: any) {
    if (error?.status === 401) pb.authStore.clear()
    throw error
  }
}

export const getRelatorioServicos = async (params?: { dataInicio?: string; dataFim?: string }) => {
  if (!pb.authStore.isValid) throw new Error('Não autorizado')
  try {
    return await pb.send('/backend/v1/relatorios/servicos', { method: 'GET', query: params })
  } catch (error: any) {
    if (error?.status === 401) pb.authStore.clear()
    throw error
  }
}

export const getRelatorioConversao = async (params?: { dataInicio?: string; dataFim?: string }) => {
  if (!pb.authStore.isValid) throw new Error('Não autorizado')
  try {
    return await pb.send('/backend/v1/relatorios/conversao', { method: 'GET', query: params })
  } catch (error: any) {
    if (error?.status === 401) pb.authStore.clear()
    throw error
  }
}

export const getRelatorioFinanceiro = async (params?: {
  dataInicio?: string
  dataFim?: string
}) => {
  if (!pb.authStore.isValid) throw new Error('Não autorizado')
  try {
    return await pb.send('/backend/v1/relatorios/financeiro', { method: 'GET', query: params })
  } catch (error: any) {
    if (error?.status === 401) pb.authStore.clear()
    throw error
  }
}

export const exportRelatorio = async (tipo: string, formato: string) => {
  if (!pb.authStore.isValid) throw new Error('Não autorizado')

  const token = pb.authStore.token
  const res = await fetch(
    `${pb.baseUrl}/backend/v1/relatorios/export?tipo=${tipo}&formato=${formato}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  )

  if (res.status === 401) {
    pb.authStore.clear()
    throw new Error('Não autorizado')
  }

  if (!res.ok) throw new Error('Falha ao exportar')

  const blob = await res.blob()
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `relatorio_${tipo}.${formato}`
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.URL.revokeObjectURL(url)
}

export const createAgendamento = async (data: any) => {
  if (!pb.authStore.isValid) throw new Error('Não autorizado')
  try {
    return await pb.collection('relatorios_agendados').create(data)
  } catch (error: any) {
    if (error?.status === 401) pb.authStore.clear()
    throw error
  }
}

export const getFluxoCaixa = async () => {
  if (!pb.authStore.isValid) throw new Error('Não autorizado')
  try {
    return await pb.send('/backend/v1/relatorios/financeiro', { method: 'GET' })
  } catch (error: any) {
    if (error?.status === 401) pb.authStore.clear()
    throw error
  }
}

export const getConversaoVendas = async () => {
  if (!pb.authStore.isValid) throw new Error('Não autorizado')
  try {
    return await pb.send('/backend/v1/relatorios/conversao', { method: 'GET' })
  } catch (error: any) {
    if (error?.status === 401) pb.authStore.clear()
    throw error
  }
}
