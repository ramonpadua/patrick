onRecordAfterUpdateSuccess((e) => {
  if (
    e.record.getString('status') === 'assinado' &&
    e.record.original().getString('status') !== 'assinado'
  ) {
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
    const numero_controle = prefix + nextNum

    const propostaId = e.record.getString('proposta_id')
    let servicosIds = []
    try {
      const proposta = $app.findRecordById('propostas', propostaId)
      servicosIds = proposta.getStringSlice('servicos_ids')
    } catch (err) {}

    const osCol = $app.findCollectionByNameOrId('ordens_servico')
    const os = new Record(osCol)
    os.set('numero_controle', numero_controle)
    os.set('contrato_id', e.record.id)
    os.set('cliente_id', e.record.getString('cliente_id'))
    os.set('servicos_ids', servicosIds)
    os.set('status', 'planejamento')

    const dataInicio = e.record.getString('data_inicio')
    const dataFim = e.record.getString('data_fim')
    if (dataInicio) os.set('data_inicio_previsto', dataInicio)
    if (dataFim) os.set('data_fim_previsto', dataFim)

    try {
      if (e.auth) {
        os.set('created_by', e.auth.id)
      }
    } catch (err) {}

    $app.save(os)
  }
  e.next()
}, 'contratos')
