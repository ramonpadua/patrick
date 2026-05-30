onRecordAfterUpdateSuccess((e) => {
  const auditCol = $app.findCollectionByNameOrId('audit_logs')
  const audit = new Record(auditCol)
  audit.set('event_name', 'update')
  audit.set('collection_name', 'ordens_servico')
  audit.set('resource_id', e.record.id)
  try {
    if (e.auth) audit.set('user_id', e.auth.id)
  } catch (err) {}

  const oldData = e.record.original().publicExport()
  const newData = e.record.publicExport()
  const diff = {}
  for (let key in newData) {
    if (JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])) {
      diff[key] = { old: oldData[key], new: newData[key] }
    }
  }

  audit.set('changes', JSON.stringify(diff))

  $app.save(audit)
  e.next()
}, 'ordens_servico')
