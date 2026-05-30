onRecordAfterUpdateSuccess(
  (e) => {
    const col = e.collection.name
    let tipo = ''
    if (col === 'unidades_medida') tipo = 'unidade_medida'
    else if (col === 'custos_operacionais') tipo = 'custo_operacional'
    else if (col === 'fatores_multiplicacao') tipo = 'fator'
    else if (col === 'margens_lucro') tipo = 'margem'
    else if (col === 'impostos_taxas') tipo = 'imposto'
    else return e.next()

    const hcCol = $app.findCollectionByNameOrId('historico_configuracao')
    const rec = new Record(hcCol)

    rec.set('tipo_configuracao', tipo)
    rec.set('operacao', 'editar')

    try {
      const prev = e.record.original()
      if (prev) {
        rec.set('valor_anterior', prev.publicExport())
      }
      rec.set('valor_novo', e.record.publicExport())
    } catch (err) {
      $app.logger().warn('Erro extraindo dados para auditoria de update', 'err', String(err))
    }

    try {
      $app.saveNoValidate(rec)
    } catch (err) {
      $app.logger().error('Erro ao salvar auditoria de update', 'err', String(err))
    }

    return e.next()
  },
  'unidades_medida',
  'custos_operacionais',
  'fatores_multiplicacao',
  'margens_lucro',
  'impostos_taxas',
)
