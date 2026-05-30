migrate(
  (app) => {
    const collection = new Collection({
      name: 'eventos',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'titulo', type: 'text', required: true, max: 255 },
        {
          name: 'tipo',
          type: 'select',
          required: true,
          values: ['atendimento', 'reuniao', 'vistoria', 'prazo_entrega', 'prazo_pagamento'],
        },
        { name: 'data_hora', type: 'date', required: true },
        { name: 'duracao_minutos', type: 'number' },
        {
          name: 'responsavel_id',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
        },
        {
          name: 'cliente_id',
          type: 'relation',
          required: false,
          collectionId: app.findCollectionByNameOrId('clientes').id,
        },
        {
          name: 'vinculado_a',
          type: 'select',
          required: false,
          values: ['crm_atendimento', 'projeto', 'financeiro', 'administrativo'],
        },
        { name: 'descricao', type: 'text', required: false, max: 1000 },
        { name: 'local', type: 'text', required: false, max: 255 },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['agendado', 'concluido', 'cancelado'],
        },
        { name: 'notificacao_whatsapp', type: 'bool', required: false },
        { name: 'notificacao_email', type: 'bool', required: false },
        { name: 'google_calendar_event_id', type: 'text', required: false },
        { name: 'created_by', type: 'relation', required: false, collectionId: '_pb_users_auth_' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_eventos_responsavel ON eventos (responsavel_id)',
        'CREATE INDEX idx_eventos_cliente ON eventos (cliente_id)',
        'CREATE INDEX idx_eventos_data_hora ON eventos (data_hora)',
        'CREATE INDEX idx_eventos_status ON eventos (status)',
        'CREATE INDEX idx_eventos_gcal ON eventos (google_calendar_event_id)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('eventos')
    app.delete(collection)
  },
)
