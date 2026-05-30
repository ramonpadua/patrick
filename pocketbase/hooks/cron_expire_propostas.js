cronAdd('expire_propostas', '0 0 * * *', () => {
  const now = new Date().toISOString()
  const records = $app.findRecordsByFilter(
    'propostas',
    "status = 'enviada' && data_validade < {:now} && data_validade != ''",
    '',
    1000,
    0,
    { now: now },
  )

  for (let i = 0; i < records.length; i++) {
    const record = records[i]
    record.set('status', 'expirada')
    $app.save(record)
  }
})
