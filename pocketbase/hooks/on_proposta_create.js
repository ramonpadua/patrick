onRecordCreate((e) => {
  if (!e || !e.record) return e.next && e.next()

  const year = new Date().getFullYear()
  let maxSeq = 0
  try {
    const records = $app.findRecordsByFilter(
      'propostas',
      `numero_controle ~ 'PTC-%/${year}'`,
      '-numero_controle',
      1,
      0,
    )
    if (records && records.length > 0) {
      const lastNum = records[0].getString('numero_controle')
      const match = lastNum ? lastNum.match(/PTC-(\d+)\/\d{4}/) : null
      if (match && match[1]) {
        maxSeq = parseInt(match[1], 10) || 0
      }
    }
  } catch (_) {}

  maxSeq++
  const num = `PTC-${String(maxSeq).padStart(3, '0')}/${year}`
  if (e.record.set) e.record.set('numero_controle', num)

  if (e.record.get && !e.record.get('data_criacao') && e.record.set) {
    e.record.set('data_criacao', new Date().toISOString())
  }

  if (e.next) e.next()
}, 'propostas')
