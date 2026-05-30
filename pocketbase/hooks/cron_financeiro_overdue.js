cronAdd('financeiro_overdue', '0 0 * * *', () => {
  const hoje = new Date().toISOString().split('T')[0] + ' 00:00:00.000Z'
  try {
    const records = $app.findRecordsByFilter(
      'financeiro',
      "status = 'pendente' && data_vencimento < {:hoje}",
      '',
      1000,
      0,
      { hoje: hoje },
    )
    for (let i = 0; i < records.length; i++) {
      records[i].set('status', 'atrasado')
      $app.save(records[i])
      console.log('Atraso atualizado: ' + records[i].id)
    }
  } catch (err) {
    console.log('Erro no cron financeiro overdue:', err)
  }
})
