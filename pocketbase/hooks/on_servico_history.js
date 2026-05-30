onRecordCreateRequest((e) => {
  e.next()

  const req = e.requestInfo()
  if (req && req.auth) {
    const col = $app.findCollectionByNameOrId('historico_servico')
    const hist = new Record(col)
    hist.set('servico_id', e.record.id)
    hist.set('usuario_id', req.auth.id)
    hist.set('operacao', 'criar')
    hist.set('valor_novo', e.record.publicExport())
    $app.saveNoValidate(hist)
  }
}, 'servicos')

onRecordUpdateRequest((e) => {
  const req = e.requestInfo()
  const authId = req && req.auth ? req.auth.id : null
  const original = e.record.original().publicExport()

  e.next()

  if (authId) {
    const col = $app.findCollectionByNameOrId('historico_servico')
    const hist = new Record(col)
    hist.set('servico_id', e.record.id)
    hist.set('usuario_id', authId)
    hist.set('operacao', 'editar')
    hist.set('valor_anterior', original)
    hist.set('valor_novo', e.record.publicExport())
    $app.saveNoValidate(hist)
  }
}, 'servicos')

onRecordDeleteRequest((e) => {
  try {
    $app.findFirstRecordByFilter('propostas', `servicos_ids ~ '${e.record.id}'`)
    throw new BadRequestError('Não é possível deletar um serviço vinculado a propostas.')
  } catch (err) {
    if (err instanceof BadRequestError) throw err
  }

  try {
    $app.findFirstRecordByFilter('ordens_servico', `servicos_ids ~ '${e.record.id}'`)
    throw new BadRequestError('Não é possível deletar um serviço vinculado a ordens de serviço.')
  } catch (err) {
    if (err instanceof BadRequestError) throw err
  }

  const req = e.requestInfo()
  if (req && req.auth) {
    const col = $app.findCollectionByNameOrId('historico_servico')
    const hist = new Record(col)
    hist.set('servico_id', e.record.id)
    hist.set('usuario_id', req.auth.id)
    hist.set('operacao', 'deletar')
    hist.set('valor_anterior', e.record.publicExport())
    $app.saveNoValidate(hist)
  }

  return e.next()
}, 'servicos')
