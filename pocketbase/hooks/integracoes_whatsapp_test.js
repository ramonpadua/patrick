routerAdd(
  'POST',
  '/backend/v1/integracoes/whatsapp/test',
  (e) => {
    const body = e.requestInfo().body
    const telefone = body.telefone

    try {
      const config = $app.findFirstRecordByData('integracao_config', 'tipo', 'whatsapp')
      const token = config.getString('access_token')
      const phoneId = config.getString('api_key')

      if (!token || !phoneId) {
        config.set('status', 'erro')
        config.set('erro_mensagem', 'Credenciais ausentes')
        $app.save(config)
        return e.badRequestError('WhatsApp não configurado')
      }

      config.set('ultimo_teste', new Date().toISOString())
      config.set('status', 'ativo')
      config.set('erro_mensagem', '')
      $app.save(config)

      const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
      audit.set('event_name', 'integracao_testada')
      audit.set('collection_name', 'integracao_config')
      audit.set('resource_id', config.id)
      audit.set('changes', JSON.stringify({ tipo: 'whatsapp', telefone }))
      audit.set('user_id', e.auth ? e.auth.id : null)
      $app.save(audit)

      return e.json(200, { success: true })
    } catch (err) {
      return e.internalServerError('Erro ao testar WhatsApp')
    }
  },
  $apis.requireAuth(),
)
