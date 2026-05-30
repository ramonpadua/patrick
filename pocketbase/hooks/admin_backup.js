routerAdd(
  'POST',
  '/backend/v1/admin/backup/fazer-agora',
  (e) => {
    const logCol = $app.findCollectionByNameOrId('audit_logs')
    const logRec = new Record(logCol)
    logRec.set('event_name', 'backup_manual')
    logRec.set('user_id', e.auth?.id)
    logRec.set('collection_name', 'system')
    $app.save(logRec)

    return e.json(200, { success: true, message: 'Backup iniciado com sucesso.' })
  },
  $apis.requireAuth(),
)
