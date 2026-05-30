routerAdd(
  'GET',
  '/backend/v1/cliente-portal/documentos/{collection}/{id}/{filename}/download',
  (e) => {
    const authRecord = e.auth
    if (!authRecord || authRecord.collection().name !== 'cliente_portal_access') {
      return e.unauthorizedError('Acesso negado')
    }
    const clienteId = authRecord.getString('cliente_id')
    const collection = e.request.pathValue('collection')
    const recordId = e.request.pathValue('id')
    const filename = e.request.pathValue('filename')

    try {
      const record = $app.findRecordById(collection, recordId)

      if (collection === 'projetos_crm') {
        const osId = record.getString('ordem_servico_id')
        const os = $app.findRecordById('ordens_servico', osId)
        if (os.getString('cliente_id') !== clienteId) {
          return e.forbiddenError('Acesso negado')
        }
      } else if (collection === 'contratos') {
        if (record.getString('cliente_id') !== clienteId) {
          return e.forbiddenError('Acesso negado')
        }
      } else {
        return e.forbiddenError('Coleção não permitida')
      }

      try {
        const auditCol = $app.findCollectionByNameOrId('audit_logs')
        const audit = new Record(auditCol)
        audit.set('event_name', 'cliente_baixou_documento')
        audit.set('resource_id', recordId)
        audit.set('collection_name', collection)
        audit.set('changes', { filename, cliente_id: clienteId })
        $app.save(audit)
      } catch (_) {}

      return e.redirect(302, `/api/files/${collection}/${recordId}/${filename}`)
    } catch (_) {
      return e.notFoundError('Documento não encontrado')
    }
  },
  $apis.requireAuth(),
)
