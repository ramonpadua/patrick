routerAdd(
  'GET',
  '/backend/v1/integracoes/cep/{cep}',
  (e) => {
    const cep = e.request.pathValue('cep')
    if (!cep || cep.length !== 8) return e.badRequestError('CEP inválido')

    const res = $http.send({
      url: 'https://viacep.com.br/ws/' + cep + '/json/',
      method: 'GET',
      timeout: 10,
    })

    if (res.statusCode !== 200 || res.json.erro) {
      return e.notFoundError('CEP não encontrado')
    }

    try {
      const audit = new Record($app.findCollectionByNameOrId('audit_logs'))
      audit.set('event_name', 'cep_consultado')
      audit.set('collection_name', 'integracao_config')
      audit.set('changes', JSON.stringify({ cep }))
      audit.set('user_id', e.auth ? e.auth.id : null)
      $app.save(audit)
    } catch (err) {
      console.log('Error saving audit log', err)
    }

    return e.json(200, res.json)
  },
  $apis.requireAuth(),
)
