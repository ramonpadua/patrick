routerAdd(
  'PATCH',
  '/backend/v1/ordens-servico/{id}/concluir',
  (e) => {
    const id = e.request.pathValue('id')
    const os = $app.findRecordById('ordens_servico', id)
    if (os.getString('status') !== 'em_execucao') {
      return e.badRequestError('Só é possível concluir ordens em execução.')
    }
    os.set('status', 'concluida')
    os.set('data_fim_real', new Date().toISOString().replace('T', ' '))
    $app.save(os)

    $apis.enrichRecord(e, os, 'cliente_id, contrato_id, servicos_ids, responsaveis_ids, created_by')

    return e.json(200, os)
  },
  $apis.requireAuth(),
)
