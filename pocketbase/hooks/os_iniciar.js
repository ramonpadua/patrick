routerAdd(
  'PATCH',
  '/backend/v1/ordens-servico/{id}/iniciar',
  (e) => {
    const id = e.request.pathValue('id')
    const os = $app.findRecordById('ordens_servico', id)
    if (os.getString('status') !== 'planejamento') {
      return e.badRequestError('Só é possível iniciar ordens em planejamento.')
    }
    os.set('status', 'em_execucao')
    os.set('data_inicio_real', new Date().toISOString().replace('T', ' '))
    $app.save(os)

    $apis.enrichRecord(e, os, 'cliente_id, contrato_id, servicos_ids, responsaveis_ids, created_by')

    return e.json(200, os)
  },
  $apis.requireAuth(),
)
