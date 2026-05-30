cronAdd('eventos_reminders', '*/15 * * * *', () => {
  const now = new Date()
  const inOneHour = new Date(now.getTime() + 60 * 60 * 1000)
  const inOneHour15 = new Date(now.getTime() + 75 * 60 * 1000)

  const records = $app.findRecordsByFilter(
    'eventos',
    "status = 'agendado' && data_hora >= {:start} && data_hora <= {:end}",
    '',
    100,
    0,
    {
      start: now.toISOString().replace('T', ' '),
      end: inOneHour15.toISOString().replace('T', ' '),
    },
  )

  for (let record of records) {
    if (record.getBool('notificacao_whatsapp')) {
      const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
      audit.set('event_name', 'evento_whatsapp_enviado')
      audit.set('collection_name', 'eventos')
      audit.set('resource_id', record.id)
      $app.save(audit)
    }
    if (record.getBool('notificacao_email')) {
      const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
      audit.set('event_name', 'evento_email_enviado')
      audit.set('collection_name', 'eventos')
      audit.set('resource_id', record.id)
      $app.save(audit)
    }
  }
})
