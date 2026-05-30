onRecordAfterCreateSuccess((e) => {
  const record = e.record

  try {
    const financeiroCol = $app.findCollectionByNameOrId('financeiro')
    const lancamento = new Record(financeiroCol)
    lancamento.set('tipo', 'despesa')
    lancamento.set('descricao', 'Impostos/Taxas - OS ' + record.getString('numero_controle'))
    lancamento.set('valor', 150.0)
    lancamento.set('categoria', 'Impostos')

    let vencimento = new Date()
    vencimento.setDate(vencimento.getDate() + 15)
    lancamento.set('data_vencimento', vencimento.toISOString())
    lancamento.set('status', 'pendente')
    lancamento.set('vinculado_a_ordem_servico_id', record.id)
    lancamento.set('cliente_id', record.getString('cliente_id'))
    lancamento.set('created_by', record.getString('created_by'))

    $app.save(lancamento)
  } catch (err) {
    console.log('Erro ao gerar despesa para OS:', err)
  }
  e.next()
}, 'ordens_servico')
