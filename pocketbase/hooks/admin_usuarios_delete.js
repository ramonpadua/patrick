routerAdd(
  'DELETE',
  '/backend/v1/admin/usuarios/{id}',
  (e) => {
    if (e.auth?.getString('cargo') !== 'administrador') return e.forbiddenError('Acesso negado')
    const id = e.request.pathValue('id')
    const record = $app.findRecordById('users', id)
    $app.delete(record)
    return e.noContent(204)
  },
  $apis.requireAuth(),
)
