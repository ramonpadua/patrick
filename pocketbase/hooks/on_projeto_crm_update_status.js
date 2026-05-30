onRecordUpdate((e) => {
  const record = e.record
  if (
    record.getString('status') === 'concluido' &&
    record.original().getString('status') !== 'concluido'
  ) {
    record.set('data_conclusao', new Date().toISOString())
  } else if (
    record.getString('status') !== 'concluido' &&
    record.original().getString('status') === 'concluido'
  ) {
    record.set('data_conclusao', '')
  }
  e.next()
}, 'projetos_crm')

onRecordAfterUpdateSuccess((e) => {
  const record = e.record
  if (record.getString('status') !== 'concluido') return e.next()

  const osId = record.getString('ordem_servico_id')
  if (!osId) return e.next()

  const count = $app.countRecords(
    'projetos_crm',
    `ordem_servico_id = '${osId}' && status != 'concluido'`,
  )
  if (count === 0) {
    try {
      const os = $app.findRecordById('ordens_servico', osId)
      if (os.getString('status') !== 'concluida') {
        os.set('status', 'concluida')
        os.set('data_fim_real', new Date().toISOString())
        $app.save(os)
      }
    } catch (_) {}
  }
  e.next()
}, 'projetos_crm')
