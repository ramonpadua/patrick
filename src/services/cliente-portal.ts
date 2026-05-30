import pb from '@/lib/pocketbase/client'

export const getPortalDashboard = () =>
  pb.send('/backend/v1/cliente-portal/dashboard', { method: 'GET' })

export const getPortalServicos = (page: number = 1) =>
  pb.send(`/backend/v1/cliente-portal/servicos?page=${page}`, { method: 'GET' })

export const getPortalServicoDetails = (id: string) =>
  pb.send(`/backend/v1/cliente-portal/servicos/${id}`, { method: 'GET' })

export const downloadPortalDocument = (collection: string, id: string, filename: string) =>
  pb.send(`/backend/v1/cliente-portal/documentos/${collection}/${id}/${filename}/download`, {
    method: 'GET',
  })

export const requestPortalPasswordReset = (email: string) =>
  pb.send('/backend/v1/cliente-portal/password-reset', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })

export const getPortalNotifications = () =>
  pb.collection('notificacoes_cliente').getList(1, 20, { sort: '-created' })

export const markNotificationRead = (id: string) =>
  pb.collection('notificacoes_cliente').update(id, { lida: true })
