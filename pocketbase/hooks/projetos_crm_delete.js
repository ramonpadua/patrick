routerAdd(
  'DELETE',
  '/backend/v1/projetos-crm/{id}',
  (e) => {
    const id = e.request.pathValue('id')
    const record = $app.findRecordById('projetos_crm', id)
    const titulo = record.getString('titulo')

    $app.delete(record)

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const audit = new Record(auditCol)
      audit.set('event_name', 'tarefa_excluida')
      if (e.auth?.id) audit.set('user_id', e.auth.id)
      audit.set('resource_id', id)
      audit.set('collection_name', 'projetos_crm')
      audit.set('changes', { titulo: titulo })
      $app.saveNoValidate(audit)
    } catch (err) {}

    return e.noContent(204)
  },
  $apis.requireAuth(),
)
