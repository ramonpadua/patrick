routerAdd('POST', '/backend/v1/cliente-portal/password-reset', (e) => {
  const body = e.requestInfo().body || {}
  if (!body.email) return e.badRequestError('Email obrigatório')

  let baseUrl = $secrets.get('PB_INSTANCE_URL') || 'http://127.0.0.1:8090'
  if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1)

  $http.send({
    url: baseUrl + '/api/collections/cliente_portal_access/request-password-reset',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: body.email }),
    timeout: 10,
  })

  return e.json(200, { message: 'Email enviado' })
})
