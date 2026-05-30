routerAdd(
  'POST',
  '/backend/v1/ordens-servico',
  (e) => {
    const body = e.requestInfo().body || {}
    const osCol = $app.findCollectionByNameOrId('ordens_servico')
    const os = new Record(osCol)

    const year = new Date().getFullYear()
    const prefix = 'OS-' + year + '-'
    let maxNumber = 0
    try {
      const records = $app.findRecordsByFilter(
        'ordens_servico',
        'numero_controle ~ {:prefix}',
        '-numero_controle',
        1,
        0,
        { prefix: prefix + '%' },
      )
      if (records.length > 0) {
        const last = records[0].getString('numero_controle')
        const num = parseInt(last.split('-')[2], 10)
        if (!isNaN(num)) maxNumber = num
      }
    } catch (err) {}
    const nextNum = (maxNumber + 1).toString().padStart(3, '0')

    os.set('numero_controle', prefix + nextNum)
    os.set('contrato_id', body.contrato_id)
    os.set('cliente_id', body.cliente_id)
    os.set('servicos_ids', body.servicos_ids)
    if (body.responsaveis_ids) os.set('responsaveis_ids', body.responsaveis_ids)
    os.set('status', 'planejamento')
    if (body.data_inicio_previsto) os.set('data_inicio_previsto', body.data_inicio_previsto)
    if (body.data_fim_previsto) os.set('data_fim_previsto', body.data_fim_previsto)
    if (e.auth) os.set('created_by', e.auth.id)

    $app.save(os)
    $apis.enrichRecord(e, os, 'cliente_id, contrato_id, servicos_ids, responsaveis_ids, created_by')

    return e.json(201, os)
  },
  $apis.requireAuth(),
)
