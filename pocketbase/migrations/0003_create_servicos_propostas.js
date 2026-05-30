migrate(
  (app) => {
    const servicos = new Collection({
      name: 'servicos',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'nome', type: 'text', required: true },
        {
          name: 'categoria',
          type: 'select',
          required: true,
          values: [
            'projeto',
            'obra',
            'consultoria',
            'topografia',
            'regularização',
            'laudos',
            'perícia',
          ],
          maxSelect: 1,
        },
        { name: 'descricao', type: 'text' },
        { name: 'valor_base', type: 'number', min: 0 },
        { name: 'tempo_estimado_dias', type: 'number', min: 0 },
        { name: 'ativo', type: 'bool' },
        { name: 'created_by', type: 'relation', collectionId: '_pb_users_auth_', maxSelect: 1 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(servicos)

    const propostas = new Collection({
      name: 'propostas',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'numero_controle', type: 'text', required: false },
        {
          name: 'cliente_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('clientes').id,
          maxSelect: 1,
        },
        {
          name: 'subcadastro_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('subcadastros').id,
          maxSelect: 1,
        },
        {
          name: 'servicos_ids',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('servicos').id,
          maxSelect: 99,
        },
        { name: 'valor_total', type: 'number', required: true, min: 0 },
        { name: 'condicoes_pagamento', type: 'text', required: true },
        { name: 'validade_dias', type: 'number', min: 1, max: 365 },
        { name: 'prazo_execucao_dias', type: 'number', min: 1 },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['rascunho', 'enviada', 'aceita', 'rejeitada', 'expirada'],
          maxSelect: 1,
        },
        { name: 'data_criacao', type: 'date' },
        { name: 'data_validade', type: 'date' },
        { name: 'data_aceita', type: 'date' },
        { name: 'created_by', type: 'relation', collectionId: '_pb_users_auth_', maxSelect: 1 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        "CREATE UNIQUE INDEX idx_propostas_numero_controle ON propostas (numero_controle) WHERE numero_controle != ''",
        'CREATE INDEX idx_propostas_status ON propostas (status)',
      ],
    })
    app.save(propostas)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('propostas'))
    app.delete(app.findCollectionByNameOrId('servicos'))
  },
)
