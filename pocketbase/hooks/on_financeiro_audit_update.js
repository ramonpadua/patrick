onRecordAfterUpdateSuccess((e) => {
  try {
    const auditCol = $app.findCollectionByNameOrId('audit_logs')
    const log = new Record(auditCol)
    log.set('event_name', 'financeiro_update')
    log.set('user_id', e.record.getString('created_by') || null)
    log.set('resource_id', e.record.id)
    log.set('collection_name', 'financeiro')

    const orig = e.record.original()
    const changes = {}
    const fields = ['status', 'valor', 'data_vencimento', 'data_pagamento']
    for (let i = 0; i < fields.length; i++) {
      const k = fields[i]
      if (e.record.getString(k) !== orig.getString(k)) {
        changes[k] = { old: orig.getString(k), new: e.record.getString(k) }
      }
    }
    log.set('changes', changes)
    $app.saveNoValidate(log)
  } catch (err) {}
  e.next()
}, 'financeiro')
