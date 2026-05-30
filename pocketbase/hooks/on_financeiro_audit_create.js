onRecordAfterCreateSuccess((e) => {
  try {
    const auditCol = $app.findCollectionByNameOrId('audit_logs')
    const log = new Record(auditCol)
    log.set('event_name', 'financeiro_create')
    log.set('user_id', e.record.getString('created_by') || null)
    log.set('resource_id', e.record.id)
    log.set('collection_name', 'financeiro')
    log.set('changes', { data: 'created', status: e.record.getString('status') })
    $app.saveNoValidate(log)
  } catch (err) {}
  e.next()
}, 'financeiro')
