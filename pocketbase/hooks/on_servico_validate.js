onRecordValidate((e) => {
  const record = e.record
  const tipo = record.getString('tipo_precificacao')

  if (tipo === 'valor_padrao') {
    if (record.getFloat('valor_padrao') <= 0) {
      throw new ValidationError(
        'valor_padrao',
        'Valor padrão é obrigatório e deve ser maior que zero.',
      )
    }
    record.set('valor_base', record.getFloat('valor_padrao'))
  } else if (tipo === 'dinamica') {
    if (record.getFloat('custo_base') <= 0) {
      throw new ValidationError('custo_base', 'Custo base é obrigatório e deve ser maior que zero.')
    }
    const custo = record.getFloat('custo_base')
    const margem = record.getFloat('margem_lucro') || 0
    record.set('valor_base', custo * (1 + margem / 100))
  }

  e.next()
}, 'servicos')
