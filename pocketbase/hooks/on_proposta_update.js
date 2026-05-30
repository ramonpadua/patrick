onRecordUpdate((e) => {
  if (!e || !e.record || typeof e.record.original !== 'function') return e.next && e.next()

  const original = e.record.original()
  if (!original || typeof original.getString !== 'function') return e.next && e.next()

  const oldStatus = original.getString('status')
  const newStatus = e.record.getString('status')

  if (oldStatus !== newStatus) {
    if (newStatus === 'enviada') {
      const dias = (e.record.getInt && e.record.getInt('validade_dias')) || 30
      const validade = new Date()
      validade.setDate(validade.getDate() + dias)
      if (e.record.set) e.record.set('data_validade', validade.toISOString())
    } else if (newStatus === 'aceita') {
      if (e.record.set) e.record.set('data_aceita', new Date().toISOString())
    }
  }

  if (e.next) e.next()
}, 'propostas')
