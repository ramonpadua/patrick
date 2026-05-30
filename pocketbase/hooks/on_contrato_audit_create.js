onRecordAfterCreateSuccess((e) => {
  try {
    const auditCol = $app.findCollectionByNameOrId('audit_logs')
    const auditRecord = new Record(auditCol)
    auditRecord.set('event_name', 'contrato_criado')

    if (e.auth) {
      auditRecord.set('user_id', e.auth.id)
    }

    auditRecord.set('resource_id', e.record.id)
    auditRecord.set('collection_name', 'contratos')
    auditRecord.set('changes', JSON.stringify({}))

    $app.save(auditRecord)
  } catch (err) {
    console.log('Error logging audit create: ', err)
  }
  e.next()
}, 'contratos')
