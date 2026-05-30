migrate(
  (app) => {
    const financeiro = new Collection({
      name: 'financeiro',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'tipo',
          type: 'select',
          required: true,
          values: ['receita', 'despesa'],
          maxSelect: 1,
        },
        { name: 'descricao', type: 'text', required: true, max: 255 },
        { name: 'valor', type: 'number', required: true, min: 0 },
        { name: 'categoria', type: 'text', required: false },
        { name: 'data_vencimento', type: 'date', required: true },
        { name: 'data_pagamento', type: 'date', required: false },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['pendente', 'pago', 'atrasado', 'cancelado'],
          maxSelect: 1,
        },
        {
          name: 'vinculado_a_contrato_id',
          type: 'relation',
          required: false,
          collectionId: app.findCollectionByNameOrId('contratos').id,
          maxSelect: 1,
        },
        {
          name: 'vinculado_a_ordem_servico_id',
          type: 'relation',
          required: false,
          collectionId: app.findCollectionByNameOrId('ordens_servico').id,
          maxSelect: 1,
        },
        {
          name: 'cliente_id',
          type: 'relation',
          required: false,
          collectionId: app.findCollectionByNameOrId('clientes').id,
          maxSelect: 1,
        },
        { name: 'observacoes', type: 'text', required: false },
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
        'CREATE INDEX idx_financeiro_tipo ON financeiro (tipo)',
        'CREATE INDEX idx_financeiro_status ON financeiro (status)',
        'CREATE INDEX idx_financeiro_data_vencimento ON financeiro (data_vencimento)',
        'CREATE INDEX idx_financeiro_cliente_id ON financeiro (cliente_id)',
        'CREATE INDEX idx_financeiro_vinculado_a_contrato_id ON financeiro (vinculado_a_contrato_id)',
      ],
    })
    app.save(financeiro)
  },
  (app) => {
    const financeiro = app.findCollectionByNameOrId('financeiro')
    app.delete(financeiro)
  },
)
