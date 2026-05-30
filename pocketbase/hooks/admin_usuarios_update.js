routerAdd(
  'PATCH',
  '/backend/v1/admin/usuarios/{id}',
  (e) => {
    if (e.auth?.getString('cargo') !== 'administrador') return e.forbiddenError('Acesso negado')
    const id = e.request.pathValue('id')
    const body = e.requestInfo().body
    const record = $app.findRecordById('users', id)

    if (body.nome !== undefined) record.set('nome', body.nome)
    if (body.email !== undefined) record.setEmail(body.email)
    if (body.telefone !== undefined) record.set('telefone', body.telefone)
    if (body.cpf !== undefined) record.set('cpf', body.cpf)
    if (body.cargo !== undefined) record.set('cargo', body.cargo)
    if (body.permissoes !== undefined) record.set('permissoes', body.permissoes)
    if (body.ativo !== undefined) record.set('ativo', body.ativo)

    $app.save(record)
    return e.json(200, record)
  },
  $apis.requireAuth(),
)
