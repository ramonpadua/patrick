routerAdd(
  'PUT',
  '/backend/v1/propostas/advanced/{id}',
  (e) => {
    const id = e.request.pathValue('id')
    const body = e.requestInfo().body

    $app.runInTransaction((txApp) => {
      const record = txApp.findRecordById('propostas', id)

      record.set('cliente_id', body.cliente_id)
      record.set('subcadastro_id', body.subcadastro_id)
      record.set('valor_total', body.valor_total)
      record.set('valor_total_calculado', body.valor_total_calculado)
      record.set('valor_total_ajustado', body.valor_total_ajustado)
      record.set('condicoes_pagamento', body.condicoes_pagamento)
      record.set('validade_dias', body.validade_dias)
      record.set('prazo_execucao_dias', body.prazo_execucao_dias)
      if (body.status) record.set('status', body.status)
      record.set('observacoes_internas', body.observacoes_internas)
      record.set('observacoes_cliente', body.observacoes_cliente)
      record.set('margem_lucro_id', body.margem_lucro_id || null)

      if (body.servicos) {
        record.set(
          'servicos_ids',
          body.servicos.map((s) => s.servico_id),
        )
      }
      txApp.save(record)

      const deleteOld = (colName) => {
        const records = txApp.findRecordsByFilter(colName, `proposta_id = '${id}'`, '', 1000, 0)
        for (const r of records) txApp.delete(r)
      }

      deleteOld('proposta_servicos')
      deleteOld('proposta_despesas')
      deleteOld('proposta_fatores')
      deleteOld('proposta_impostos_taxas')

      if (body.servicos) {
        const col = txApp.findCollectionByNameOrId('proposta_servicos')
        for (const s of body.servicos) {
          const sr = new Record(col)
          sr.set('proposta_id', id)
          sr.set('servico_id', s.servico_id)
          sr.set('quantidade', s.quantidade)
          sr.set('valor_unitario_base', s.valor_unitario_base)
          sr.set('valor_total_item', s.valor_total_item)
          sr.set('fatores_aplicados_json', s.fatores_aplicados_json)
          txApp.save(sr)
        }
      }

      if (body.despesas) {
        const col = txApp.findCollectionByNameOrId('proposta_despesas')
        for (const d of body.despesas) {
          const dr = new Record(col)
          dr.set('proposta_id', id)
          dr.set('custo_operacional_id', d.custo_operacional_id)
          dr.set('quantidade', d.quantidade)
          dr.set('valor_unitario', d.valor_unitario)
          dr.set('valor_total_despesa', d.valor_total_despesa)
          txApp.save(dr)
        }
      }

      if (body.fatores) {
        const col = txApp.findCollectionByNameOrId('proposta_fatores')
        for (const f of body.fatores) {
          const fr = new Record(col)
          fr.set('proposta_id', id)
          fr.set('fator_id', f.fator_id)
          fr.set('nivel_id', f.nivel_id)
          fr.set('multiplicador', f.multiplicador)
          txApp.save(fr)
        }
      }

      if (body.impostos) {
        const col = txApp.findCollectionByNameOrId('proposta_impostos_taxas')
        for (const i of body.impostos) {
          const ir = new Record(col)
          ir.set('proposta_id', id)
          ir.set('imposto_taxa_id', i.imposto_taxa_id)
          ir.set('porcentagem', i.porcentagem)
          ir.set('valor_calculado', i.valor_calculado)
          txApp.save(ir)
        }
      }

      if (body.justificativa_ajuste) {
        const col = txApp.findCollectionByNameOrId('historico_proposta_precificacao')
        const hr = new Record(col)
        hr.set('proposta_id', id)
        hr.set('usuario_id', e.auth.id)
        hr.set('campo_ajustado', 'valor_total')
        hr.set('valor_anterior', body.valor_total_calculado)
        hr.set('valor_novo', body.valor_total_ajustado)
        hr.set('justificativa', body.justificativa_ajuste)
        txApp.save(hr)
      }
    })

    return e.json(200, { id })
  },
  $apis.requireAuth(),
)
