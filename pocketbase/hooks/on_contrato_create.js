onRecordCreateRequest((e) => {
  const year = new Date().getFullYear()
  const prefix = `CPS-${year}-`

  let nextSeq = 1
  try {
    const records = $app.findRecordsByFilter(
      'contratos',
      `numero_controle ~ '${prefix}%'`,
      '-numero_controle',
      1,
      0,
    )
    if (records.length > 0) {
      const lastNum = records[0].getString('numero_controle')
      const parts = lastNum.split('-')
      if (parts.length === 3) {
        nextSeq = parseInt(parts[2], 10) + 1
      }
    }
  } catch (err) {}

  const seqStr = String(nextSeq).padStart(3, '0')
  e.record.set('numero_controle', `${prefix}${seqStr}`)

  e.next()
}, 'contratos')
