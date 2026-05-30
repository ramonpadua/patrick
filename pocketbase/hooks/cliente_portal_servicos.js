routerAdd(
  'GET',
  '/backend/v1/cliente-portal/servicos',
  (e) => {
    const authRecord = e.auth
    if (!authRecord || authRecord.collection().name !== 'cliente_portal_access') {
      return e.unauthorizedError('Acesso negado')
    }
    const clienteId = authRecord.getString('cliente_id')
    const page = parseInt(e.request.url.query().get('page') || '1')
    const limit = 10
    const offset = (page - 1) * limit

    const ordens = $app.findRecordsByFilter(
      'ordens_servico',
      `cliente_id = '${clienteId}'`,
      '-created',
      limit,
      offset,
    )
    $apis.enrichRecords(e, ordens, 'contrato_id', 'servicos_ids')

    return e.json(200, {
      items: ordens,
      page,
      limit,
    })
  },
  $apis.requireAuth(),
)
