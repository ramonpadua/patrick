routerAdd(
  'PUT',
  '/backend/v1/projetos-crm/{id}',
  (e) => {
    const id = e.request.pathValue('id')
    const record = $app.findRecordById('projetos_crm', id)
    const originalStatus = record.getString('status')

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

    const errors = {}

    if (isMultipart) {
      try {
        e.bindBody(d)
        if (d.titulo) record.set('titulo', d.titulo)
        if (d.ordem_servico_id) record.set('ordem_servico_id', d.ordem_servico_id)
        if (d.responsavel_id) record.set('responsavel_id', d.responsavel_id)
        if (d.status) record.set('status', d.status)
        if (d.prioridade) record.set('prioridade', d.prioridade)
        record.set('descricao', d.descricao || '')
        record.set('data_vencimento', d.data_vencimento || '')
        record.set('anotacoes', d.anotacoes || '')
      } catch (err) {
        throw new BadRequestError('Erro ao processar formulário', {
          form: new ValidationError('invalid', err.message),
        })
      }
    } else {
      const body = e.requestInfo().body || {}
      if (body.titulo !== undefined) record.set('titulo', String(body.titulo || ''))
      if (body.ordem_servico_id !== undefined)
        record.set('ordem_servico_id', String(body.ordem_servico_id || ''))
      if (body.responsavel_id !== undefined)
        record.set('responsavel_id', String(body.responsavel_id || ''))
      if (body.status !== undefined) record.set('status', String(body.status || ''))
      if (body.prioridade !== undefined) record.set('prioridade', String(body.prioridade || ''))
      if (body.descricao !== undefined) record.set('descricao', String(body.descricao || ''))
      if (body.data_vencimento !== undefined)
        record.set('data_vencimento', String(body.data_vencimento || ''))
      if (body.anotacoes !== undefined) record.set('anotacoes', String(body.anotacoes || ''))
    }

    const osId = record.getString('ordem_servico_id')
    if (!osId) {
      errors['ordem_servico_id'] = new ValidationError('required', 'Ordem de serviço é obrigatória')
    } else {
      try {
        $app.findRecordById('ordens_servico', osId)
      } catch (_) {
        errors['ordem_servico_id'] = new ValidationError('invalid', 'Ordem de serviço inválida')
      }
    }

    const respId = record.getString('responsavel_id')
    if (!respId) {
      errors['responsavel_id'] = new ValidationError('required', 'Responsável é obrigatório')
    } else {
      try {
        $app.findRecordById('users', respId)
      } catch (_) {
        errors['responsavel_id'] = new ValidationError('invalid', 'Responsável inválido')
      }
    }

    if (!record.getString('titulo')) {
      errors['titulo'] = new ValidationError('required', 'Título é obrigatório')
    }

    if (Object.keys(errors).length > 0) {
      throw new BadRequestError('Dados inválidos', errors)
    }

    const files = e.findUploadedFiles('documentos')
    if (files && files.length > 0) {
      record.set('documentos+', files)
    }

    try {
      $app.save(record)
    } catch (err) {
      const eData = err.data || {}
      const mapped = {}
      for (const k in eData) {
        mapped[k] = new ValidationError('invalid', eData[k].message || 'Valor inválido')
      }
      if (Object.keys(mapped).length > 0) {
        throw new BadRequestError('Dados inválidos', mapped)
      }
      throw new BadRequestError('Erro de validação ao salvar', {
        form: new ValidationError('invalid', err.message || 'Erro desconhecido'),
      })
    }

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const audit = new Record(auditCol)
      audit.set('event_name', 'tarefa_atualizada')
      if (originalStatus !== record.getString('status')) {
        audit.set('event_name', 'tarefa_status_alterado')
        audit.set('changes', { status: { old: originalStatus, new: record.getString('status') } })
      }
      if (e.auth?.id) audit.set('user_id', e.auth.id)
      audit.set('resource_id', record.id)
      audit.set('collection_name', 'projetos_crm')
      $app.saveNoValidate(audit)
    } catch (err) {}

    $apis.enrichRecord(e, record, 'responsavel_id', 'ordem_servico_id.cliente_id')
    return e.json(200, record)
  },
  $apis.requireAuth(),
)
