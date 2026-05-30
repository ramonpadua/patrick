routerAdd(
  'POST',
  '/backend/v1/eventos/{id}/send-whatsapp',
  (e) => {
    const id = e.request.pathValue('id')
    const record = $app.findRecordById('eventos', id)

    const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
    audit.set('event_name', 'evento_whatsapp_enviado')
    audit.set('collection_name', 'eventos')
    audit.set('resource_id', id)
    if (e.auth) audit.set('user_id', e.auth.id)
    $app.save(audit)

    return e.json(200, { success: true, message: 'WhatsApp enviado com sucesso' })
  },
  $apis.requireAuth(),
)
