cronAdd('relatorios_agendados_job', '0 0 * * *', () => {
  const agendados = $app.findRecordsByFilter(
    'relatorios_agendados',
    'proximo_envio <= @now',
    'created',
    1000,
    0,
  )

  agendados.forEach((r) => {
    console.log(
      'Enviando relatório ' +
        r.getString('tipo_relatorio') +
        ' para ' +
        r.getString('email_destinatario'),
    )

    const freq = r.getString('frequencia')
    let nextDate = new Date()
    if (freq === 'diaria') nextDate.setDate(nextDate.getDate() + 1)
    else if (freq === 'semanal') nextDate.setDate(nextDate.getDate() + 7)
    else if (freq === 'mensal') nextDate.setMonth(nextDate.getMonth() + 1)

    r.set('proximo_envio', nextDate.toISOString().replace('T', ' ').substring(0, 19) + 'Z')
    $app.save(r)
  })
})
