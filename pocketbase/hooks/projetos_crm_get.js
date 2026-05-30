routerAdd(
  'GET',
  '/backend/v1/projetos-crm/{id}',
  (e) => {
    const id = e.request.pathValue('id')
    const record = $app.findRecordById('projetos_crm', id)
    $apis.enrichRecord(e, record, 'responsavel_id', 'ordem_servico_id')
    return e.json(200, record)
  },
  $apis.requireAuth(),
)
