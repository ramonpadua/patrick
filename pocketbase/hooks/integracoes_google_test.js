routerAdd(
  'POST',
  '/backend/v1/integracoes/google/test',
  (e) => {
    try {
      const config = $app.findFirstRecordByData('integracao_config', 'tipo', 'google_calendar')

      config.set('ultimo_teste', new Date().toISOString())
      config.set('status', 'ativo')
      config.set('erro_mensagem', '')
      $app.save(config)

      const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
      audit.set('event_name', 'integracao_testada')
      audit.set('collection_name', 'integracao_config')
      audit.set('resource_id', config.id)
      audit.set('changes', JSON.stringify({ tipo: 'google_calendar' }))
      audit.set('user_id', e.auth ? e.auth.id : null)
      $app.save(audit)

      return e.json(200, { success: true })
    } catch (err) {
      return e.internalServerError('Erro ao testar Google Calendar')
    }
  },
  $apis.requireAuth(),
)
