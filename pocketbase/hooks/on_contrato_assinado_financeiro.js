onRecordAfterUpdateSuccess((e) => {
  const record = e.record
  const original = record.original()

  if (record.getString('status') === 'assinado' && original.getString('status') !== 'assinado') {
    try {
      const proposta = $app.findRecordById('propostas', record.getString('proposta_id'))
      const valor = proposta.getFloat('valor_total')

      const financeiroCol = $app.findCollectionByNameOrId('financeiro')
      const lancamento = new Record(financeiroCol)
      lancamento.set('tipo', 'receita')
      lancamento.set('descricao', 'Contrato ' + record.getString('numero_controle') + ' assinado')
      lancamento.set('valor', valor)
      lancamento.set('categoria', 'Serviços')

      let vencimento = new Date()
      vencimento.setDate(vencimento.getDate() + 30)
      lancamento.set('data_vencimento', vencimento.toISOString())
      lancamento.set('status', 'pendente')
      lancamento.set('vinculado_a_contrato_id', record.id)
      lancamento.set('cliente_id', record.getString('cliente_id'))
      lancamento.set('created_by', record.getString('created_by'))

      $app.save(lancamento)
    } catch (err) {
      console.log('Erro ao gerar receita para contrato:', err)
    }
  }
  e.next()
}, 'contratos')
