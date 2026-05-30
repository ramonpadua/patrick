routerAdd(
  'GET',
  '/backend/v1/projetos-crm',
  (e) => {
    const filter = e.requestInfo().query['filter'] || ''
    const sort = e.requestInfo().query['sort'] || '-created'
    const limit = parseInt(e.requestInfo().query['limit']) || 500
    const offset = parseInt(e.requestInfo().query['offset']) || 0

    const records = $app.findRecordsByFilter('projetos_crm', filter, sort, limit, offset)
    $apis.enrichRecords(e, records, 'responsavel_id', 'ordem_servico_id.cliente_id')
    return e.json(200, records)
  },
  $apis.requireAuth(),
)
