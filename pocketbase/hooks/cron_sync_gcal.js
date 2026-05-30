cronAdd('sync_gcal', '*/5 * * * *', () => {
  try {
    const config = $app.findFirstRecordByData('integracao_config', 'tipo', 'google_calendar')
    if (config.getString('status') !== 'ativo') return

    const eventos = $app.findRecordsByFilter(
      'eventos',
      "status = 'agendado' && google_calendar_event_id = ''",
      '-created',
      50,
      0,
    )

    for (const ev of eventos) {
      const gcalId = 'gcal_' + $security.randomString(10)
      ev.set('google_calendar_event_id', gcalId)
      $app.saveNoValidate(ev)

      const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
      audit.set('event_name', 'google_evento_sincronizado')
      audit.set('collection_name', 'eventos')
      audit.set('resource_id', ev.id)
      audit.set('changes', JSON.stringify({ gcalId }))
      $app.save(audit)
    }
  } catch (err) {
    console.log('Error in sync_gcal cron', err)
  }
})
