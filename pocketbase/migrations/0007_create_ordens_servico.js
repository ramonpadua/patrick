migrate(
  (app) => {
    const collection = new Collection({
      name: 'ordens_servico',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'numero_controle', type: 'text', required: true },
        {
          name: 'contrato_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('contratos').id,
          maxSelect: 1,
        },
        {
          name: 'cliente_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('clientes').id,
          maxSelect: 1,
        },
        {
          name: 'servicos_ids',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('servicos').id,
          maxSelect: null,
        },
        {
          name: 'responsaveis_ids',
          type: 'relation',
          required: false,
          collectionId: '_pb_users_auth_',
          maxSelect: null,
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['planejamento', 'em_execucao', 'concluida', 'cancelada'],
        },
        { name: 'data_inicio_previsto', type: 'date', required: false },
        { name: 'data_fim_previsto', type: 'date', required: false },
        { name: 'data_inicio_real', type: 'date', required: false },
        { name: 'data_fim_real', type: 'date', required: false },
        {
          name: 'created_by',
          type: 'relation',
          required: false,
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_os_numero_controle ON ordens_servico (numero_controle)',
        'CREATE INDEX idx_os_contrato_id ON ordens_servico (contrato_id)',
        'CREATE INDEX idx_os_cliente_id ON ordens_servico (cliente_id)',
        'CREATE INDEX idx_os_status ON ordens_servico (status)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('ordens_servico')
    app.delete(collection)
  },
)
