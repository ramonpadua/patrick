routerAdd('POST', '/backend/v1/usuario/revogar-sessoes', (e) => {
  let user = e.auth

  // Fallback to manual token parsing if e.auth is not populated
  if (!user && !e.hasSuperuserAuth()) {
    const authHeader =
      e.request.header.get('Authorization') || e.requestInfo().headers['authorization'] || ''
    const token = authHeader.replace('Bearer ', '').trim()
    if (token) {
      try {
        user = $app.findAuthRecordByToken(token)
      } catch (_) {}
    }
  }

  const body = e.requestInfo().body || {}
  const targetUserId = body.userId

  const isAdmin = e.hasSuperuserAuth() || (user && user.getString('cargo') === 'administrador')

  let userToRevoke = null

  if (targetUserId) {
    if (!isAdmin) {
      return e.forbiddenError('Sem permissão para revogar sessões de outros usuários.')
    }
    try {
      userToRevoke = $app.findRecordById('users', targetUserId)
    } catch (_) {
      return e.notFoundError('Usuário não encontrado.')
    }
  } else {
    if (!user) {
      return e.unauthorizedError('Acesso negado. Token inválido ou ausente.')
    }
    userToRevoke = user
  }

  userToRevoke.set('tokenKey', $security.randomString(50))
  $app.save(userToRevoke)

  const auditCol = $app.findCollectionByNameOrId('audit_logs')
  const log = new Record(auditCol)
  log.set('event_name', 'revoke_sessions')
  log.set('user_id', user ? user.id : null)
  log.set('resource_id', userToRevoke.id)
  log.set('collection_name', 'users')
  log.set('changes', { action: 'All alternative sessions revoked' })
  $app.saveNoValidate(log)

  return e.json(200, {
    message: 'Sessões revogadas com sucesso. Você precisará fazer login novamente.',
  })
})
