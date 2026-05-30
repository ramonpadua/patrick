import pb from '@/lib/pocketbase/client'

export const getAdminUsuarios = () => pb.send('/backend/v1/admin/usuarios', { method: 'GET' })
export const createAdminUsuario = (data: any) =>
  pb.send('/backend/v1/admin/usuarios', { method: 'POST', body: JSON.stringify(data) })
export const updateAdminUsuario = (id: string, data: any) =>
  pb.send(`/backend/v1/admin/usuarios/${id}`, { method: 'PATCH', body: JSON.stringify(data) })
export const resetAdminUsuarioPassword = (id: string, password: string) =>
  pb.send(`/backend/v1/admin/usuarios/${id}/reset-password`, {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
export const deleteAdminUsuario = (id: string) =>
  pb.send(`/backend/v1/admin/usuarios/${id}`, { method: 'DELETE' })

export const aplicarPermissoes = (matrix: any) =>
  pb.send('/backend/v1/admin/aplicar-permissoes', {
    method: 'POST',
    body: JSON.stringify({ matrix }),
  })

export const testarEmailSMTP = (data: any) =>
  pb.send('/backend/v1/admin/configuracao/email/testar', {
    method: 'POST',
    body: JSON.stringify(data),
  })

export const fazerBackupAgora = () =>
  pb.send('/backend/v1/admin/backup/fazer-agora', { method: 'POST' })
