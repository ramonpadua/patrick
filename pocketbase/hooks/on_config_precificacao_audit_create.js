onRecordAfterCreateSuccess(
  (e) => {
    try {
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

      // Fallback safely since HTTP context (e.auth) doesn't exist in after-success hooks
      const userId = e.record.getString('created_by') || ''
      if (userId) rec.set('usuario_id', userId)

      rec.set('tipo_configuracao', tipo)
      rec.set('operacao', 'criar')
      rec.set('valor_novo', JSON.parse(JSON.stringify(e.record)))

      $app.saveNoValidate(rec)
    } catch (err) {
      $app
        .logger()
        .error(
          'Error in on_config_precificacao_audit_create hook',
          'error',
          err?.toString?.() || 'unknown',
        )
    }
    return e.next()
  },
  'unidades_medida',
  'custos_operacionais',
  'fatores_multiplicacao',
  'margens_lucro',
  'impostos_taxas',
)
