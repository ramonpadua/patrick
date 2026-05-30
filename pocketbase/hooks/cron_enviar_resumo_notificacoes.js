cronAdd('cron_enviar_resumo_notificacoes', '0 18 * * *', () => {
  const logCol = $app.findCollectionByNameOrId('audit_logs')
  const logRec = new Record(logCol)
  logRec.set('event_name', 'resumo_notificacoes_enviado')
  logRec.set('collection_name', 'system')
  $app.save(logRec)
})
