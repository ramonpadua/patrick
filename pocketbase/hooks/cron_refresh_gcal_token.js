cronAdd('refresh_gcal_token', '0 0 * * *', () => {
  try {
    const config = $app.findFirstRecordByData('integracao_config', 'tipo', 'google_calendar')
    if (config.getString('status') !== 'ativo') return

    config.set('access_token', 'mock_refreshed_token_' + $security.randomString(5))
    $app.save(config)

    const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
    audit.set('event_name', 'google_token_atualizado')
    audit.set('collection_name', 'integracao_config')
    audit.set('resource_id', config.id)
    $app.save(audit)
  } catch (err) {
    console.log('Error in refresh_gcal_token cron', err)
  }
})
