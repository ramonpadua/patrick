onRecordAfterCreateSuccess(
  (e) => {
    const auditCol = $app.findCollectionByNameOrId('audit_logs')
    const audit = new Record(auditCol)
    audit.set('event_name', 'create')
    if (e.auth) audit.set('user_id', e.auth.id)
    audit.set('resource_id', e.record.id)
    audit.set('collection_name', e.record.collection().name)
    audit.set('changes', e.record.publicExport())
    $app.save(audit)
    e.next()
  },
  'representante_legal',
  'pessoa_contato',
)

onRecordAfterUpdateSuccess(
  (e) => {
    const auditCol = $app.findCollectionByNameOrId('audit_logs')
    const audit = new Record(auditCol)
    audit.set('event_name', 'update')
    if (e.auth) audit.set('user_id', e.auth.id)
    audit.set('resource_id', e.record.id)
    audit.set('collection_name', e.record.collection().name)

    const changes = {}
    const original = e.record.original()
    const fields = e.record.collection().fields
    for (let f of fields) {
      const newVal = e.record.get(f.name)
      const oldVal = original.get(f.name)
      if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
        changes[f.name] = { old: oldVal, new: newVal }
      }
    }
    audit.set('changes', changes)
    $app.save(audit)
    e.next()
  },
  'representante_legal',
  'pessoa_contato',
)

onRecordAfterDeleteSuccess(
  (e) => {
    const auditCol = $app.findCollectionByNameOrId('audit_logs')
    const audit = new Record(auditCol)
    audit.set('event_name', 'delete')
    if (e.auth) audit.set('user_id', e.auth.id)
    audit.set('resource_id', e.record.id)
    audit.set('collection_name', e.record.collection().name)
    audit.set('changes', e.record.publicExport())
    $app.save(audit)
    e.next()
  },
  'representante_legal',
  'pessoa_contato',
)
