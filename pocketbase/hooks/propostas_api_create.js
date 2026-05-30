routerAdd(
  'POST',
  '/backend/v1/propostas/advanced',
  (e) => {
    let body = {}
    try {
      body = e.requestInfo().body || {}
    } catch (_) {}
    let propostaId = ''

    // Validation
    if (!body.cliente_id) throw new BadRequestError('cliente_id é obrigatório')
    if (!body.subcadastro_id) throw new BadRequestError('subcadastro_id é obrigatório')
    if (!body.servicos || !Array.isArray(body.servicos) || body.servicos.length === 0)
      throw new BadRequestError('Pelo menos um serviço é obrigatório')

    $app.runInTransaction((txApp) => {
      // Validate Relations
      try {
        txApp.findRecordById('clientes', body.cliente_id)
      } catch (_) {
        throw new BadRequestError(`Cliente inválido: ${body.cliente_id}`)
      }
      try {
        txApp.findRecordById('subcadastros', body.subcadastro_id)
      } catch (_) {
        throw new BadRequestError(`Subcadastro inválido: ${body.subcadastro_id}`)
      }

      for (const s of body.servicos) {
        try {
          if (s && s.servico_id) txApp.findRecordById('servicos', s.servico_id)
        } catch (_) {
          throw new BadRequestError(`Serviço inválido: ${s ? s.servico_id : 'undefined'}`)
        }
      }
      if (body.despesas && Array.isArray(body.despesas)) {
        for (const d of body.despesas) {
          try {
            if (d && d.custo_operacional_id)
              txApp.findRecordById('custos_operacionais', d.custo_operacional_id)
          } catch (_) {
            throw new BadRequestError(
              `Custo operacional inválido: ${d ? d.custo_operacional_id : 'undefined'}`,
            )
          }
        }
      }
      if (body.fatores && Array.isArray(body.fatores)) {
        for (const f of body.fatores) {
          try {
            if (f && f.fator_id) txApp.findRecordById('fatores_multiplicacao', f.fator_id)
          } catch (_) {
            throw new BadRequestError(`Fator inválido: ${f ? f.fator_id : 'undefined'}`)
          }
          try {
            if (f && f.nivel_id) txApp.findRecordById('niveis_fator', f.nivel_id)
          } catch (_) {
            throw new BadRequestError(`Nível de fator inválido: ${f ? f.nivel_id : 'undefined'}`)
          }
        }
      }
      if (body.impostos && Array.isArray(body.impostos)) {
        for (const i of body.impostos) {
          try {
            if (i && i.imposto_taxa_id) txApp.findRecordById('impostos_taxas', i.imposto_taxa_id)
          } catch (_) {
            throw new BadRequestError(
              `Imposto/Taxa inválido: ${i ? i.imposto_taxa_id : 'undefined'}`,
            )
          }
        }
      }
      if (body.margem_lucro_id) {
        try {
          txApp.findRecordById('margens_lucro', body.margem_lucro_id)
        } catch (_) {
          throw new BadRequestError(`Margem de lucro inválida: ${body.margem_lucro_id}`)
        }
      }

      const propostasCol = txApp.findCollectionByNameOrId('propostas')
      const record = new Record(propostasCol)
      record.set('cliente_id', body.cliente_id)
      record.set('subcadastro_id', body.subcadastro_id)
      record.set('valor_total', Number(body.valor_total) || 0)
      record.set('valor_total_calculado', Number(body.valor_total_calculado) || 0)
      record.set('valor_total_ajustado', Number(body.valor_total_ajustado) || 0)
      record.set('condicoes_pagamento', body.condicoes_pagamento || '')
      record.set('validade_dias', Number(body.validade_dias) || 0)
      record.set('prazo_execucao_dias', Number(body.prazo_execucao_dias) || 0)
      record.set('status', body.status || 'rascunho')
      record.set('observacoes_internas', body.observacoes_internas || '')
      record.set('observacoes_cliente', body.observacoes_cliente || '')
      record.set('versao', 1)
      if (body.margem_lucro_id) record.set('margem_lucro_id', body.margem_lucro_id)

      let authId = ''
      try {
        if (e.auth && e.auth.id) authId = e.auth.id
      } catch (_) {}
      record.set('created_by', authId)

      if (body.servicos && Array.isArray(body.servicos) && body.servicos.length > 0) {
        record.set('servicos_ids', body.servicos.map((s) => s.servico_id).filter(Boolean))
      }

      txApp.save(record)
      propostaId = record.id

      if (body.servicos && Array.isArray(body.servicos)) {
        const col = txApp.findCollectionByNameOrId('proposta_servicos')
        for (const s of body.servicos) {
          if (!s || !s.servico_id) continue
          const sr = new Record(col)
          sr.set('proposta_id', propostaId)
          sr.set('servico_id', s.servico_id)
          sr.set('quantidade', Number(s.quantidade) || 0)
          sr.set('valor_unitario_base', Number(s.valor_unitario_base) || 0)
          sr.set('valor_total_item', Number(s.valor_total_item) || 0)
          sr.set('fatores_aplicados_json', s.fatores_aplicados_json || null)
          txApp.save(sr)
        }
      }

      if (body.despesas && Array.isArray(body.despesas)) {
        const col = txApp.findCollectionByNameOrId('proposta_despesas')
        for (const d of body.despesas) {
          if (!d || !d.custo_operacional_id) continue
          const dr = new Record(col)
          dr.set('proposta_id', propostaId)
          dr.set('custo_operacional_id', d.custo_operacional_id)
          dr.set('quantidade', Number(d.quantidade) || 0)
          dr.set('valor_unitario', Number(d.valor_unitario) || 0)
          dr.set('valor_total_despesa', Number(d.valor_total_despesa) || 0)
          txApp.save(dr)
        }
      }

      if (body.fatores && Array.isArray(body.fatores)) {
        const col = txApp.findCollectionByNameOrId('proposta_fatores')
        for (const f of body.fatores) {
          if (!f || !f.fator_id || !f.nivel_id) continue
          const fr = new Record(col)
          fr.set('proposta_id', propostaId)
          fr.set('fator_id', f.fator_id)
          fr.set('nivel_id', f.nivel_id)
          fr.set('multiplicador', Number(f.multiplicador) || 0)
          txApp.save(fr)
        }
      }

      if (body.impostos && Array.isArray(body.impostos)) {
        const col = txApp.findCollectionByNameOrId('proposta_impostos_taxas')
        for (const i of body.impostos) {
          if (!i || !i.imposto_taxa_id) continue
          const ir = new Record(col)
          ir.set('proposta_id', propostaId)
          ir.set('imposto_taxa_id', i.imposto_taxa_id)
          ir.set('porcentagem', Number(i.porcentagem) || 0)
          ir.set('valor_calculado', Number(i.valor_calculado) || 0)
          txApp.save(ir)
        }
      }

      const valorTotalAjustado = Number(body.valor_total_ajustado) || 0
      const valorTotalCalculado = Number(body.valor_total_calculado) || 0

      if (valorTotalAjustado > 0 && valorTotalAjustado !== valorTotalCalculado) {
        if (!body.justificativa_ajuste) {
          throw new BadRequestError('Justificativa é obrigatória para ajustes de valor')
        }
        const col = txApp.findCollectionByNameOrId('historico_proposta_precificacao')
        const hr = new Record(col)
        hr.set('proposta_id', propostaId)
        hr.set('usuario_id', authId)
        hr.set('campo_ajustado', 'valor_total')
        hr.set('valor_anterior', valorTotalCalculado)
        hr.set('valor_novo', valorTotalAjustado)
        hr.set('justificativa', body.justificativa_ajuste)
        txApp.save(hr)
      }

      // Audit Log
      try {
        const auditCol = txApp.findCollectionByNameOrId('audit_logs')
        const auditRecord = new Record(auditCol)
        auditRecord.set('event_name', 'proposta_advanced_created')
        auditRecord.set('user_id', authId)
        auditRecord.set('resource_id', propostaId)
        auditRecord.set('collection_name', 'propostas')
        auditRecord.set('changes', { payload: body })
        txApp.save(auditRecord)
      } catch (err) {
        $app.logger().error('Failed to create advanced audit log', 'err', String(err))
      }
    })

    return e.json(201, { id: propostaId })
  },
  $apis.requireAuth(),
)
