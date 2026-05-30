import pb from '@/lib/pocketbase/client'

export const getSubcadastrosByCliente = async (clienteId: string) => {
  return pb.collection('subcadastros').getFullList({
    filter: `cliente_id = '${clienteId}'`,
    sort: '-created',
  })
}

export const createSubcadastro = async (data: any) => {
  return pb.collection('subcadastros').create({ ...data, created_by: pb.authStore.record?.id })
}

export const updateSubcadastro = async (id: string, data: any) => {
  return pb.collection('subcadastros').update(id, data)
}

export const deleteSubcadastro = async (id: string) => {
  return pb.collection('subcadastros').delete(id)
}
