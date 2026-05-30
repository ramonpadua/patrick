routerAdd(
  'POST',
  '/backend/v1/projetos-crm',
  (e) => {
    const collection = $app.findCollectionByNameOrId('projetos_crm')
    const record = new Record(collection)

    const isMultipart = (e.requestInfo().headers['content-type'] || '').includes(
      'multipart/form-data',
    )

    const d = new DynamicModel({
      titulo: '',
      ordem_servico_id: '',
      responsavel_id: '',
      status: '',
      prioridade: '',
      descricao: '',
      data_vencimento: '',
      anotacoes: '',
    })

    let tituloToLog = ''

    if (isMultipart) {
      e.bindBody(d)
      if (!d.titulo) throw new BadRequestError('Título é obrigatório')
      if (!d.ordem_servico_id) throw new BadRequestError('Ordem de serviço é obrigatória')
      if (!d.responsavel_id) throw new BadRequestError('Responsável é obrigatório')

      record.set('titulo', d.titulo)
      record.set('ordem_servico_id', d.ordem_servico_id)
      record.set('responsavel_id', d.responsavel_id)
      record.set('status', d.status || 'backlog')
      record.set('prioridade', d.prioridade || 'media')
      record.set('descricao', d.descricao)
      record.set('data_vencimento', d.data_vencimento || '')
      record.set('anotacoes', d.anotacoes)
      tituloToLog = d.titulo
    } else {
      const body = e.requestInfo().body || {}
      if (!body.titulo) throw new BadRequestError('Título é obrigatório')
      if (!body.ordem_servico_id) throw new BadRequestError('Ordem de serviço é obrigatória')
      if (!body.responsavel_id) throw new BadRequestError('Responsável é obrigatório')

      record.set('titulo', body.titulo)
      record.set('ordem_servico_id', body.ordem_servico_id)
      record.set('responsavel_id', body.responsavel_id)
      record.set('status', body.status || 'backlog')
      record.set('prioridade', body.prioridade || 'media')
      if (body.descricao !== undefined) record.set('descricao', body.descricao)
      if (body.data_vencimento !== undefined) record.set('data_vencimento', body.data_vencimento)
      if (body.anotacoes !== undefined) record.set('anotacoes', body.anotacoes)
      tituloToLog = body.titulo
    }

    try {
      $app.findRecordById('ordens_servico', record.getString('ordem_servico_id'))
    } catch (_) {
      throw new BadRequestError('Ordem de serviço inválida')
    }

    try {
      $app.findRecordById('users', record.getString('responsavel_id'))
    } catch (_) {
      throw new BadRequestError('Responsável inválido')
    }

    if (e.auth) {
      record.set('created_by', e.auth.id)
    }

    const files = e.findUploadedFiles('documentos')
    if (files && files.length > 0) {
      record.set('documentos', files)
    }

    $app.save(record)

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const audit = new Record(auditCol)
      audit.set('event_name', 'tarefa_criada')
      if (e.auth?.id) audit.set('user_id', e.auth.id)
      audit.set('resource_id', record.id)
      audit.set('collection_name', 'projetos_crm')
      audit.set('changes', { titulo: tituloToLog })
      $app.saveNoValidate(audit)
    } catch (err) {}

    $apis.enrichRecord(e, record, 'responsavel_id', 'ordem_servico_id.cliente_id')
    return e.json(201, record)
  },
  $apis.requireAuth(),
)
