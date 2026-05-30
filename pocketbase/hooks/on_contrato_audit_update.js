onRecordAfterUpdateSuccess((e) => {
  try {
    const auditCol = $app.findCollectionByNameOrId('audit_logs')
    const auditRecord = new Record(auditCol)

    const original = e.record.original()
    const oldStatus = original.getString('status')
    const newStatus = e.record.getString('status')

    let eventName = 'contrato_atualizado'
    if (oldStatus !== 'assinado' && newStatus === 'assinado') {
      eventName = 'contrato_assinado'
    } else if (oldStatus !== 'cancelado' && newStatus === 'cancelado') {
      eventName = 'contrato_deletado'
    }

    auditRecord.set('event_name', eventName)

    if (e.auth) {
      auditRecord.set('user_id', e.auth.id)
    }

    auditRecord.set('resource_id', e.record.id)
    auditRecord.set('collection_name', 'contratos')

    const changes = {}
    const fields = ['status', 'data_assinatura', 'data_inicio', 'data_fim']
    for (const f of fields) {
      const oldVal = original.getString(f)
      const newVal = e.record.getString(f)
      if (oldVal !== newVal) {
        changes[f] = { old: oldVal, new: newVal }
      }
    }
    auditRecord.set('changes', JSON.stringify(changes))

    $app.save(auditRecord)
  } catch (err) {
    console.log('Error logging audit update: ', err)
  }
  e.next()
}, 'contratos')
