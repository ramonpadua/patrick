onRecordAfterDeleteSuccess(
  (e) => {
    try {
      const evt = $app.findFirstRecordByData('eventos', 'source_id', e.record.id)
      $app.delete(evt)
    } catch (_) {}
    return e.next()
  },
  'propostas',
  'contratos',
  'projetos_crm',
  'financeiro',
)
