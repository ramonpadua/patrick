migrate(
  (app) => {
    const eventos = app.findCollectionByNameOrId('eventos')

    let adminId = ''
    try {
      adminId = app.findFirstRecordByFilter('users', "cargo='administrador'").id
    } catch (_) {}

    // Propostas
    const propostas = app.findRecordsByFilter('propostas', "data_validade != ''", '', 1000, 0)
    for (let i = 0; i < propostas.length; i++) {
      const pro = propostas[i]
      if (pro.getString('status') === 'rascunho') continue
      try {
        app.findFirstRecordByData('eventos', 'source_id', pro.id)
      } catch (_) {
        const evt = new Record(eventos)
        evt.set('source_id', pro.id)
        let clienteNome = ''
        try {
          clienteNome = app
            .findRecordById('clientes', pro.getString('cliente_id'))
            .getString('nome')
        } catch (_) {}
        evt.set(
          'titulo',
          `Vencimento Proposta: ${pro.getString('numero_controle')} - ${clienteNome}`,
        )
        evt.set('tipo', 'prazo_entrega')
        evt.set('data_hora', pro.getString('data_validade'))
        evt.set('vinculado_a', 'crm_atendimento')
        evt.set('descricao', 'Entrar em contato com o cliente para follow-up da proposta.')
        evt.set('responsavel_id', pro.getString('created_by') || adminId)
        evt.set('cliente_id', pro.getString('cliente_id'))
        const st = pro.getString('status')
        evt.set(
          'status',
          st === 'aceita'
            ? 'concluido'
            : st === 'rejeitada' || st === 'expirada'
              ? 'cancelado'
              : 'agendado',
        )
        app.save(evt)
      }
    }

    // Contratos
    const contratos = app.findRecordsByFilter('contratos', "data_fim != ''", '', 1000, 0)
    for (let i = 0; i < contratos.length; i++) {
      const con = contratos[i]
      try {
        app.findFirstRecordByData('eventos', 'source_id', con.id)
      } catch (_) {
        const evt = new Record(eventos)
        evt.set('source_id', con.id)
        let clienteNome = ''
        try {
          clienteNome = app
            .findRecordById('clientes', con.getString('cliente_id'))
            .getString('nome')
        } catch (_) {}
        evt.set('titulo', `Término Contrato: ${con.getString('numero_controle')} - ${clienteNome}`)
        evt.set('tipo', 'prazo_entrega')
        evt.set('data_hora', con.getString('data_fim'))
        evt.set('vinculado_a', 'administrativo')
        evt.set('responsavel_id', con.getString('created_by') || adminId)
        evt.set('cliente_id', con.getString('cliente_id'))
        const st = con.getString('status')
        evt.set(
          'status',
          st === 'encerrado' ? 'concluido' : st === 'cancelado' ? 'cancelado' : 'agendado',
        )
        app.save(evt)
      }
    }

    // Projetos CRM
    const projetos = app.findRecordsByFilter('projetos_crm', "data_vencimento != ''", '', 1000, 0)
    for (let i = 0; i < projetos.length; i++) {
      const proj = projetos[i]
      try {
        app.findFirstRecordByData('eventos', 'source_id', proj.id)
      } catch (_) {
        const evt = new Record(eventos)
        evt.set('source_id', proj.id)
        evt.set('titulo', `Prazo Projeto: ${proj.getString('titulo')}`)
        evt.set('tipo', 'prazo_entrega')
        evt.set('data_hora', proj.getString('data_vencimento'))
        evt.set('vinculado_a', 'projeto')
        evt.set('responsavel_id', proj.getString('responsavel_id') || adminId)
        const st = proj.getString('status')
        evt.set('status', st === 'concluido' ? 'concluido' : 'agendado')
        try {
          const os = app.findRecordById('ordens_servico', proj.getString('ordem_servico_id'))
          evt.set('cliente_id', os.getString('cliente_id'))
        } catch (_) {}
        app.save(evt)
      }
    }

    // Financeiro
    const financeiros = app.findRecordsByFilter('financeiro', "data_vencimento != ''", '', 1000, 0)
    for (let i = 0; i < financeiros.length; i++) {
      const fin = financeiros[i]
      try {
        app.findFirstRecordByData('eventos', 'source_id', fin.id)
      } catch (_) {
        const evt = new Record(eventos)
        evt.set('source_id', fin.id)
        const t = fin.getString('tipo')
        const T = t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Financeiro'
        evt.set('titulo', `${T} - ${fin.getString('descricao')}`)
        evt.set('tipo', 'prazo_pagamento')
        evt.set('data_hora', fin.getString('data_vencimento'))
        evt.set('vinculado_a', 'financeiro')
        evt.set('responsavel_id', fin.getString('created_by') || adminId)
        evt.set('cliente_id', fin.getString('cliente_id'))
        const st = fin.getString('status')
        evt.set(
          'status',
          st === 'pago' ? 'concluido' : st === 'cancelado' ? 'cancelado' : 'agendado',
        )
        app.save(evt)
      }
    }
  },
  (app) => {
    // Revert not implemented for seeded events
  },
)
