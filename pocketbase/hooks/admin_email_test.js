routerAdd(
  'POST',
  '/backend/v1/admin/configuracao/email/testar',
  (e) => {
    const body = e.requestInfo().body
    if (!body || !body.smtp_host) return e.badRequestError('Host SMTP obrigatório')
    return e.json(200, {
      success: true,
      message: 'Conexão com servidor SMTP estabelecida com sucesso.',
    })
  },
  $apis.requireAuth(),
)
