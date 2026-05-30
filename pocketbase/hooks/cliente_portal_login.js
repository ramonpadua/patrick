routerAdd('POST', '/backend/v1/cliente-portal/login', (e) => {
  const body = e.requestInfo().body
  if (!body.email || !body.password) return e.badRequestError('Email e senha obrigatórios')

  let baseUrl = $secrets.get('PB_INSTANCE_URL') || 'http://127.0.0.1:8090'
  if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1)

  const res = $http.send({
    url: baseUrl + '/api/collections/cliente_portal_access/auth-with-password',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identity: body.email, password: body.password }),
    timeout: 15,
  })

  if (res.statusCode !== 200) {
    return e.unauthorizedError('Credenciais inválidas')
  }

  const authData = res.json

  try {
    const portalUser = $app.findRecordById('cliente_portal_access', authData.record.id)
    portalUser.set('ultimo_acesso', new Date().toISOString())
    $app.save(portalUser)
  } catch (err) {
    console.log('Error updating ultimo_acesso', err)
  }

  try {
    const auditCol = $app.findCollectionByNameOrId('audit_logs')
    const audit = new Record(auditCol)
    audit.set('event_name', 'cliente_login')
    audit.set('resource_id', authData.record.id)
    audit.set('collection_name', 'cliente_portal_access')
    audit.set('changes', { email: body.email })
    $app.save(audit)
  } catch (err) {
    console.log('Audit log error:', err)
  }

  return e.json(200, authData)
})
