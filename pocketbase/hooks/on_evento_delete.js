onRecordAfterDeleteSuccess((e) => {
  const record = e.record

  const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
  audit.set('event_name', 'evento_deletado')
  audit.set('collection_name', 'eventos')
  audit.set('resource_id', record.id)
  if (e.auth) audit.set('user_id', e.auth.id)
  $app.save(audit)

  e.next()
}, 'eventos')
