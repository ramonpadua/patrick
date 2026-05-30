onRecordAfterUpdateSuccess((e) => {
  const original = e.record.original()
  const changes = {}
  const trackedFields = [
    'name',
    'telefone',
    'bio',
    'tema',
    'idioma',
    'notificacoes_email',
    'notificacoes_whatsapp',
    'notificacoes_sistema',
    'mostrar_email',
    'mostrar_telefone',
    'cargo',
    'categoria_id',
    'permissoes',
  ]

  for (const field of trackedFields) {
    const oldVal = original.get(field)
    const newVal = e.record.get(field)
    if (oldVal !== newVal) {
      changes[field] = { old: oldVal, new: newVal }
    }
  }

  if (e.record.getString('passwordHash') !== original.getString('passwordHash')) {
    changes['password'] = { changed: true }
  }

  if (Object.keys(changes).length > 0) {
    const auditCol = $app.findCollectionByNameOrId('audit_logs')
    const log = new Record(auditCol)
    log.set('event_name', 'update_user_profile')
    log.set('user_id', e.record.id)
    log.set('resource_id', e.record.id)
    log.set('collection_name', 'users')
    log.set('changes', changes)
    $app.saveNoValidate(log)
  }

  return e.next()
}, 'users')
