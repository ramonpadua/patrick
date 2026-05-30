migrate(
  (app) => {
    try {
      const osCol = app.findCollectionByNameOrId('ordens_servico')

      // Idempotent check
      try {
        app.findFirstRecordByData('ordens_servico', 'numero_controle', 'OS-2026-001')
        return
      } catch (_) {}

      const contratos = app.findRecordsByFilter('contratos', '', '', 1, 0)
      if (contratos.length > 0) {
        const contrato = contratos[0]
        const clienteId = contrato.getString('cliente_id')

        let servicosIds = []
        try {
          const proposta = app.findRecordById('propostas', contrato.getString('proposta_id'))
          servicosIds = proposta.getStringSlice('servicos_ids')
        } catch (err) {}

        const record = new Record(osCol)
        record.set('numero_controle', 'OS-2026-001')
        record.set('contrato_id', contrato.id)
        record.set('cliente_id', clienteId)
        record.set('servicos_ids', servicosIds)
        record.set('status', 'planejamento')
        record.set(
          'data_inicio_previsto',
          contrato.getString('data_inicio') || new Date().toISOString().replace('T', ' '),
        )

        try {
          const admin = app.findAuthRecordByEmail('_pb_users_auth_', 'patrick.cravo@hotmail.com')
          if (admin) {
            record.set('responsaveis_ids', [admin.id])
            record.set('created_by', admin.id)
          }
        } catch (err) {}

        app.save(record)
      }
    } catch (e) {}
  },
  (app) => {
    try {
      const record = app.findFirstRecordByData('ordens_servico', 'numero_controle', 'OS-2026-001')
      app.delete(record)
    } catch (_) {}
  },
)
