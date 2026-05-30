import pb from '@/lib/pocketbase/client'
import { RecordModel } from 'pocketbase'

export const getClientes = async (page = 1, filter = '', sort = '-created') => {
  return pb.collection('clientes').getList(page, 25, { filter, sort })
}

export const getClienteById = async (id: string) => {
  return pb.collection('clientes').getOne(id)
}

export const createCliente = async (data: any) => {
  const { representante, contato, ...clienteData } = data
  const cliente = await pb
    .collection('clientes')
    .create({ ...clienteData, created_by: pb.authStore.record?.id })

  if (representante && cliente.tipo === 'PJ') {
    const rep = await pb
      .collection('representante_legal')
      .create({ ...representante, cliente_id: cliente.id, ativo: true })
    await pb.collection('clientes').update(cliente.id, { representante_legal_id: rep.id })
  }
  if (contato && contato.nome) {
    const cont = await pb
      .collection('pessoa_contato')
      .create({ ...contato, cliente_id: cliente.id, ativo: true })
    await pb.collection('clientes').update(cliente.id, { pessoa_contato_id: cont.id })
  }
  return cliente
}

export const updateCliente = async (id: string, data: any) => {
  const { representante, contato, ...clienteData } = data
  const cliente = await pb.collection('clientes').update(id, {
    ...clienteData,
    updated_by: pb.authStore.record?.id,
  })

  if (representante && cliente.tipo === 'PJ') {
    if (representante.id) {
      await pb.collection('representante_legal').update(representante.id, representante)
    } else {
      const rep = await pb
        .collection('representante_legal')
        .create({ ...representante, cliente_id: id, ativo: true })
      await pb.collection('clientes').update(id, { representante_legal_id: rep.id })
    }
  }

  if (contato && contato.nome) {
    if (contato.id) {
      await pb.collection('pessoa_contato').update(contato.id, contato)
    } else {
      const cont = await pb
        .collection('pessoa_contato')
        .create({ ...contato, cliente_id: id, ativo: true })
      await pb.collection('clientes').update(id, { pessoa_contato_id: cont.id })
    }
  }
  return cliente
}

export const softDeleteCliente = async (id: string) => {
  return pb.collection('clientes').update(id, { status: 'inativo' })
}
