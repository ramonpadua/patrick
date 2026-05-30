onRecordAfterCreateSuccess((e) => {
  const auditCol = $app.findCollectionByNameOrId('audit_logs')
  const audit = new Record(auditCol)
  audit.set('event_name', 'create')
  audit.set('collection_name', 'ordens_servico')
  audit.set('resource_id', e.record.id)
  try {
    if (e.auth) audit.set('user_id', e.auth.id)
  } catch (err) {}

  audit.set('changes', JSON.stringify(e.record.publicExport()))

  $app.save(audit)
  e.next()
}, 'ordens_servico')
