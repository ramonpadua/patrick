routerAdd(
  'PUT',
  '/backend/v1/ordens-servico/{id}',
  (e) => {
    const id = e.request.pathValue('id')
    const os = $app.findRecordById('ordens_servico', id)
    if (os.getString('status') !== 'planejamento') {
      return e.badRequestError('Só é possível editar ordens em planejamento.')
    }

    const body = e.requestInfo().body || {}

    if (body.status === 'cancelada') {
      os.set('status', 'cancelada')
    } else {
      if (body.data_inicio_previsto !== undefined)
        os.set('data_inicio_previsto', body.data_inicio_previsto)
      if (body.data_fim_previsto !== undefined) os.set('data_fim_previsto', body.data_fim_previsto)
      if (body.responsaveis_ids !== undefined) os.set('responsaveis_ids', body.responsaveis_ids)
      if (body.servicos_ids !== undefined) os.set('servicos_ids', body.servicos_ids)
    }

    $app.save(os)
    $apis.enrichRecord(e, os, 'cliente_id, contrato_id, servicos_ids, responsaveis_ids, created_by')

    return e.json(200, os)
  },
  $apis.requireAuth(),
)
