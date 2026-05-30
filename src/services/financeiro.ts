import pb from '@/lib/pocketbase/client'

export const getLancamentos = () =>
  pb
    .collection('financeiro')
    .getFullList({ expand: 'cliente_id,vinculado_a_contrato_id', sort: '-created' })

export const createLancamento = (data: any) => {
  data.created_by = pb.authStore.model?.id
  return pb.collection('financeiro').create(data)
}

export const updateLancamento = (id: string, data: any) =>
  pb.collection('financeiro').update(id, data)

export const deleteLancamento = async (id: string) => {
  const record = await pb.collection('financeiro').getOne(id)
  if (record.status === 'pendente') {
    return pb.collection('financeiro').update(id, { status: 'cancelado' })
  }
  throw new Error('Apenas lançamentos pendentes podem ser cancelados.')
}
