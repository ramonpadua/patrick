routerAdd(
  'PATCH',
  '/backend/v1/projetos-crm/{id}/status',
  (e) => {
    const id = e.request.pathValue('id')
    const record = $app.findRecordById('projetos_crm', id)
    const body = e.requestInfo().body || {}

    if (!body.status) return e.badRequestError('Status is required')

    const originalStatus = record.getString('status')
    record.set('status', body.status)
    $app.save(record)

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const audit = new Record(auditCol)
      audit.set('event_name', 'tarefa_status_alterado')
      audit.set('changes', { status: { old: originalStatus, new: record.getString('status') } })
      if (e.auth?.id) audit.set('user_id', e.auth.id)
      audit.set('resource_id', record.id)
      audit.set('collection_name', 'projetos_crm')
      $app.saveNoValidate(audit)
    } catch (err) {}

    $apis.enrichRecord(e, record, 'responsavel_id', 'ordem_servico_id.cliente_id')
    return e.json(200, record)
  },
  $apis.requireAuth(),
)
