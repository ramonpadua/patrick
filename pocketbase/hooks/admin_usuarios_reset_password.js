routerAdd(
  'POST',
  '/backend/v1/admin/usuarios/{id}/reset-password',
  (e) => {
    if (e.auth?.getString('cargo') !== 'administrador') return e.forbiddenError('Acesso negado')
    const id = e.request.pathValue('id')
    const body = e.requestInfo().body
    if (!body.password) return e.badRequestError('Senha obrigatória')

    const record = $app.findRecordById('users', id)
    record.setPassword(body.password)
    $app.save(record)

    return e.json(200, { success: true })
  },
  $apis.requireAuth(),
)
