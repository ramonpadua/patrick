onRecordAfterCreateSuccess((e) => {
  const record = e.record

  const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
  audit.set('event_name', 'evento_criado')
  audit.set('collection_name', 'eventos')
  audit.set('resource_id', record.id)
  audit.set('user_id', record.getString('created_by') || record.getString('responsavel_id'))
  audit.set('changes', JSON.stringify(record.publicExport()))
  $app.save(audit)

  if (record.getBool('notificacao_whatsapp')) {
    try {
      const wppAudit = new Record($app.findCollectionByNameOrId('audit_logs'))
      wppAudit.set('event_name', 'whatsapp_mensagem_enviada')
      wppAudit.set('collection_name', 'eventos')
      wppAudit.set('resource_id', record.id)
      wppAudit.set('changes', JSON.stringify({ trigger: 'create' }))
      $app.save(wppAudit)
    } catch (err) {
      console.log('Error logging whatsapp send', err)
    }
  }

  e.next()
}, 'eventos')
