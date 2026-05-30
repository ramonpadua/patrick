routerAdd(
  'GET',
  '/backend/v1/cliente-portal/servicos/{id}',
  (e) => {
    const authRecord = e.auth
    if (!authRecord || authRecord.collection().name !== 'cliente_portal_access') {
      return e.unauthorizedError('Acesso negado')
    }
    const clienteId = authRecord.getString('cliente_id')
    const id = e.request.pathValue('id')

    try {
      const os = $app.findRecordById('ordens_servico', id)
      if (os.getString('cliente_id') !== clienteId) {
        return e.forbiddenError('Acesso negado a este serviço')
      }

      $apis.enrichRecord(e, os, 'contrato_id', 'servicos_ids', 'responsaveis_ids')

      let documentos = []
      try {
        const projetos = $app.findRecordsByFilter(
          'projetos_crm',
          `ordem_servico_id = '${os.id}'`,
          '-created',
          50,
          0,
        )
        projetos.forEach((p) => {
          const docs = p.getStringSlice('documentos')
          if (docs && docs.length > 0) {
            docs.forEach((doc) => {
              documentos.push({
                id: p.id,
                nome: doc,
                tipo: 'Projeto',
                collection: 'projetos_crm',
                data_upload: p.getString('created'),
              })
            })
          }
        })
      } catch (_) {}

      try {
        const auditCol = $app.findCollectionByNameOrId('audit_logs')
        const audit = new Record(auditCol)
        audit.set('event_name', 'cliente_visualizou_servico')
        audit.set('resource_id', os.id)
        audit.set('collection_name', 'ordens_servico')
        audit.set('changes', { cliente_id: clienteId })
        $app.save(audit)
      } catch (_) {}

      return e.json(200, {
        ordem_servico: os,
        documentos: documentos,
      })
    } catch (_) {
      return e.notFoundError('Serviço não encontrado')
    }
  },
  $apis.requireAuth(),
)
