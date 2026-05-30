onRecordAfterCreateSuccess((e) => {
  if (!e || !e.record) return e.next && e.next()

  try {
    const col = $app.findCollectionByNameOrId('audit_logs')
    const audit = new Record(col)
    audit.set('event_name', 'proposta_criada')

    let userId = ''
    if (typeof e.record.getString === 'function') {
      userId = e.record.getString('created_by')
    }

    try {
      if (typeof e.requestInfo === 'function') {
        const info = e.requestInfo()
        if (info && info.auth && info.auth.id) {
          userId = info.auth.id
        }
      }
    } catch (_) {}

    audit.set('user_id', userId)
    audit.set('resource_id', e.record.id || '')

    let cName = 'propostas'
    try {
      if (e.collection && e.collection.name) {
        cName = e.collection.name
      } else if (e.record.collection && typeof e.record.collection === 'function') {
        cName = e.record.collection().name
      }
    } catch (_) {}
    audit.set('collection_name', cName)

    audit.set('changes', {
      novo_status: typeof e.record.getString === 'function' ? e.record.getString('status') : '',
      numero: typeof e.record.getString === 'function' ? e.record.getString('numero_controle') : '',
    })
    $app.save(audit)
  } catch (err) {
    $app.logger().error('Audit create error', 'err', String(err))
  }

  if (e.next) e.next()
}, 'propostas')

onRecordAfterUpdateSuccess((e) => {
  if (!e || !e.record || typeof e.record.original !== 'function') return e.next && e.next()

  try {
    const original = e.record.original()
    if (!original || typeof original.getString !== 'function') return e.next && e.next()

    const oldStatus = original.getString('status')
    const newStatus = typeof e.record.getString === 'function' ? e.record.getString('status') : ''

    let eventName = 'proposta_atualizada'
    if (oldStatus !== newStatus) {
      if (newStatus === 'enviada') eventName = 'proposta_enviada'
      else if (newStatus === 'aceita') eventName = 'proposta_aceita'
      else if (newStatus === 'rejeitada') eventName = 'proposta_rejeitada'
      else if (newStatus === 'expirada') eventName = 'proposta_expirada'
    }

    const col = $app.findCollectionByNameOrId('audit_logs')
    const audit = new Record(col)
    audit.set('event_name', eventName)

    let userId = typeof e.record.getString === 'function' ? e.record.getString('created_by') : ''
    try {
      if (typeof e.requestInfo === 'function') {
        const info = e.requestInfo()
        if (info && info.auth && info.auth.id) {
          userId = info.auth.id
        }
      }
    } catch (_) {}

    audit.set('user_id', userId)
    audit.set('resource_id', e.record.id || '')

    let cName = 'propostas'
    try {
      if (e.collection && e.collection.name) {
        cName = e.collection.name
      } else if (e.record.collection && typeof e.record.collection === 'function') {
        cName = e.record.collection().name
      }
    } catch (_) {}
    audit.set('collection_name', cName)

    audit.set('changes', { status_antigo: oldStatus, status_novo: newStatus })
    $app.save(audit)
  } catch (err) {
    $app.logger().error('Audit update error', 'err', String(err))
  }

  if (e.next) e.next()
}, 'propostas')

onRecordAfterDeleteSuccess((e) => {
  if (!e || !e.record) return e.next && e.next()

  try {
    const col = $app.findCollectionByNameOrId('audit_logs')
    const audit = new Record(col)
    audit.set('event_name', 'proposta_deletada')

    let userId = ''
    if (typeof e.record.getString === 'function') {
      userId = e.record.getString('created_by')
    }

    try {
      if (typeof e.requestInfo === 'function') {
        const info = e.requestInfo()
        if (info && info.auth && info.auth.id) {
          userId = info.auth.id
        }
      }
    } catch (_) {}

    audit.set('user_id', userId)
    audit.set('resource_id', e.record.id || '')

    let cName = 'propostas'
    try {
      if (e.collection && e.collection.name) {
        cName = e.collection.name
      } else if (e.record.collection && typeof e.record.collection === 'function') {
        cName = e.record.collection().name
      }
    } catch (_) {}
    audit.set('collection_name', cName)

    audit.set('changes', {
      numero: typeof e.record.getString === 'function' ? e.record.getString('numero_controle') : '',
    })
    $app.save(audit)
  } catch (err) {
    $app.logger().error('Audit delete error', 'err', String(err))
  }

  if (e.next) e.next()
}, 'propostas')
