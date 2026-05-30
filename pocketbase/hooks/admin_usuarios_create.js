routerAdd(
  'POST',
  '/backend/v1/admin/usuarios',
  (e) => {
    if (e.auth?.getString('cargo') !== 'administrador') return e.forbiddenError('Acesso negado')
    const body = e.requestInfo().body
    const col = $app.findCollectionByNameOrId('users')
    const record = new Record(col)

    record.set('nome', body.nome)
    record.setEmail(body.email)
    record.setPassword(body.password)
    record.set('telefone', body.telefone || '')
    record.set('cpf', body.cpf || '')
    record.set('cargo', body.cargo || 'operacional')
    record.set('permissoes', body.permissoes || {})
    record.set('ativo', body.ativo !== false)
    record.setVerified(true)

    $app.save(record)
    return e.json(200, record)
  },
  $apis.requireAuth(),
)
