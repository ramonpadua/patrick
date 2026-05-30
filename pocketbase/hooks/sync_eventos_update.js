onRecordAfterUpdateSuccess(
  (e) => {
    const colName = e.record.collectionName()
    const eventos = $app.findCollectionByNameOrId('eventos')

    let evt
    try {
      evt = $app.findFirstRecordByData('eventos', 'source_id', e.record.id)
    } catch (_) {
      evt = new Record(eventos)
      evt.set('source_id', e.record.id)
    }

    let adminId = ''
    try {
      adminId = $app.findFirstRecordByFilter('users', "cargo='administrador'").id
    } catch (_) {}

    if (colName === 'propostas') {
      if (!e.record.getString('data_validade') || e.record.getString('status') === 'rascunho') {
        if (evt.id) $app.delete(evt)
        return e.next()
      }
      let clienteNome = ''
      try {
        clienteNome = $app
          .findRecordById('clientes', e.record.getString('cliente_id'))
          .getString('nome')
      } catch (_) {}
      evt.set(
        'titulo',
        `Vencimento Proposta: ${e.record.getString('numero_controle')} - ${clienteNome}`,
      )
      evt.set('tipo', 'prazo_entrega')
      evt.set('data_hora', e.record.getString('data_validade'))
      evt.set('vinculado_a', 'crm_atendimento')
      evt.set('descricao', 'Entrar em contato com o cliente para follow-up da proposta.')
      evt.set('responsavel_id', e.record.getString('created_by') || adminId)
      evt.set('cliente_id', e.record.getString('cliente_id'))
      const st = e.record.getString('status')
      evt.set(
        'status',
        st === 'aceita'
          ? 'concluido'
          : st === 'rejeitada' || st === 'expirada'
            ? 'cancelado'
            : 'agendado',
      )
    } else if (colName === 'contratos') {
      if (!e.record.getString('data_fim')) {
        if (evt.id) $app.delete(evt)
        return e.next()
      }
      let clienteNome = ''
      try {
        clienteNome = $app
          .findRecordById('clientes', e.record.getString('cliente_id'))
          .getString('nome')
      } catch (_) {}
      evt.set(
        'titulo',
        `Término Contrato: ${e.record.getString('numero_controle')} - ${clienteNome}`,
      )
      evt.set('tipo', 'prazo_entrega')
      evt.set('data_hora', e.record.getString('data_fim'))
      evt.set('vinculado_a', 'administrativo')
      evt.set('responsavel_id', e.record.getString('created_by') || adminId)
      evt.set('cliente_id', e.record.getString('cliente_id'))
      const st = e.record.getString('status')
      evt.set(
        'status',
        st === 'encerrado' ? 'concluido' : st === 'cancelado' ? 'cancelado' : 'agendado',
      )
    } else if (colName === 'projetos_crm') {
      if (!e.record.getString('data_vencimento')) {
        if (evt.id) $app.delete(evt)
        return e.next()
      }
      evt.set('titulo', `Prazo Projeto: ${e.record.getString('titulo')}`)
      evt.set('tipo', 'prazo_entrega')
      evt.set('data_hora', e.record.getString('data_vencimento'))
      evt.set('vinculado_a', 'projeto')
      evt.set('responsavel_id', e.record.getString('responsavel_id') || adminId)
      const st = e.record.getString('status')
      evt.set('status', st === 'concluido' ? 'concluido' : 'agendado')
      try {
        const os = $app.findRecordById('ordens_servico', e.record.getString('ordem_servico_id'))
        evt.set('cliente_id', os.getString('cliente_id'))
      } catch (_) {}
    } else if (colName === 'financeiro') {
      if (!e.record.getString('data_vencimento')) {
        if (evt.id) $app.delete(evt)
        return e.next()
      }
      const t = e.record.getString('tipo')
      const T = t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Financeiro'
      evt.set('titulo', `${T} - ${e.record.getString('descricao')}`)
      evt.set('tipo', 'prazo_pagamento')
      evt.set('data_hora', e.record.getString('data_vencimento'))
      evt.set('vinculado_a', 'financeiro')
      evt.set('responsavel_id', e.record.getString('created_by') || adminId)
      evt.set('cliente_id', e.record.getString('cliente_id'))
      const st = e.record.getString('status')
      evt.set('status', st === 'pago' ? 'concluido' : st === 'cancelado' ? 'cancelado' : 'agendado')
    } else {
      return e.next()
    }

    $app.save(evt)
    return e.next()
  },
  'propostas',
  'contratos',
  'projetos_crm',
  'financeiro',
)
