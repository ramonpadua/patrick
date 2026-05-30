onRecordAfterUpdateSuccess((e) => {
  const logCol = $app.findCollectionByNameOrId('audit_logs')
  const logRec = new Record(logCol)
  logRec.set('event_name', 'configuracao_alterada')
  if (e.requestInfo && e.requestInfo().auth) {
    logRec.set('user_id', e.requestInfo().auth.id)
  }
  logRec.set('collection_name', 'configuracao_seguranca')
  logRec.set('resource_id', e.record.id)
  logRec.set('changes', {
    old: e.record.original().getString('valor'),
    new: e.record.getString('valor'),
    key: e.record.getString('chave'),
  })
  $app.save(logRec)
  e.next()
}, 'configuracao_seguranca')
