onRecordDeleteRequest(
  (e) => {
    const col = e.collection.name
    const id = e.record.id

    try {
      if (col === 'unidades_medida') {
        let inUse = false
        try {
          $app.findFirstRecordByFilter('custos_operacionais', 'unidade_medida_id = {:id}', { id })
          inUse = true
        } catch (_) {}
        try {
          $app.findFirstRecordByFilter('proposta_servicos', 'unidade_medida_id = {:id}', { id })
          inUse = true
        } catch (_) {}

        if (inUse) {
          throw new BadRequestError(
            'Esta unidade de medida está em uso em outros módulos e não pode ser excluída.',
          )
        }
      } else if (col === 'custos_operacionais') {
        try {
          $app.findFirstRecordByFilter('proposta_despesas', 'custo_operacional_id = {:id}', { id })
          throw new BadRequestError(
            'Este custo operacional está em uso em propostas e não pode ser excluído.',
          )
        } catch (err) {
          if (err instanceof BadRequestError) throw err
        }
      } else if (col === 'fatores_multiplicacao') {
        let inUse = false
        try {
          $app.findFirstRecordByFilter('proposta_fatores', 'fator_id = {:id}', { id })
          inUse = true
        } catch (_) {}
        try {
          $app.findFirstRecordByFilter('niveis_fator', 'fator_id = {:id}', { id })
          inUse = true
        } catch (_) {}

        if (inUse) {
          throw new BadRequestError(
            'Este fator de multiplicação está em uso (propostas ou níveis) e não pode ser excluído.',
          )
        }
      } else if (col === 'margens_lucro') {
        try {
          $app.findFirstRecordByFilter('propostas', 'margem_lucro_id = {:id}', { id })
          throw new BadRequestError(
            'Esta margem de lucro está em uso em propostas e não pode ser excluída.',
          )
        } catch (err) {
          if (err instanceof BadRequestError) throw err
        }
      } else if (col === 'impostos_taxas') {
        try {
          $app.findFirstRecordByFilter('proposta_impostos_taxas', 'imposto_taxa_id = {:id}', { id })
          throw new BadRequestError(
            'Este imposto/taxa está em uso em propostas e não pode ser excluído.',
          )
        } catch (err) {
          if (err instanceof BadRequestError) throw err
        }
      }
    } catch (err) {
      if (err instanceof BadRequestError) {
        throw err
      }
      $app.logger().error('Erro ao validar exclusao', 'err', String(err))
    }

    return e.next()
  },
  'unidades_medida',
  'custos_operacionais',
  'fatores_multiplicacao',
  'margens_lucro',
  'impostos_taxas',
)
