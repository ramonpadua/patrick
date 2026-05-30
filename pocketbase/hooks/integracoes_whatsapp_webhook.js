routerAdd('POST', '/backend/v1/webhook/whatsapp', (e) => {
  const body = e.requestInfo().body

  try {
    const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
    audit.set('event_name', 'whatsapp_webhook_recebido')
    audit.set('collection_name', 'integracao_config')
    audit.set('changes', JSON.stringify(body))
    $app.save(audit)
  } catch (err) {
    console.log('Error saving webhook audit log', err)
  }

  return e.json(200, { received: true })
})
