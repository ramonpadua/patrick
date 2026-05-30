cronAdd('cron_backup_automatico', '0 2 * * *', () => {
  const logCol = $app.findCollectionByNameOrId('audit_logs')
  const logRec = new Record(logCol)
  logRec.set('event_name', 'backup_automatico')
  logRec.set('collection_name', 'system')
  $app.save(logRec)
})
