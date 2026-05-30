migrate(
  (app) => {
    const modelos = new Collection({
      name: 'modelos_contrato',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'nome', type: 'text', required: true },
        {
          name: 'tipo',
          type: 'select',
          required: true,
          values: ['prestacao_servicos', 'obra', 'consultoria'],
        },
        { name: 'conteudo_template', type: 'editor' },
        { name: 'clausulas_padrao', type: 'json' },
        { name: 'ativo', type: 'bool' },
        { name: 'created_by', type: 'relation', collectionId: '_pb_users_auth_', maxSelect: 1 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_modelos_contrato_tipo ON modelos_contrato (tipo)'],
    })
    app.save(modelos)

    const propostasId = app.findCollectionByNameOrId('propostas').id
    const clientesId = app.findCollectionByNameOrId('clientes').id

    const contratos = new Collection({
      name: 'contratos',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'numero_controle', type: 'text' },
        {
          name: 'proposta_id',
          type: 'relation',
          collectionId: propostasId,
          required: true,
          maxSelect: 1,
        },
        {
          name: 'cliente_id',
          type: 'relation',
          collectionId: clientesId,
          required: true,
          maxSelect: 1,
        },
        {
          name: 'tipo_contrato',
          type: 'select',
          required: true,
          values: ['prestacao_servicos', 'obra', 'consultoria'],
        },
        {
          name: 'modelo_contrato_id',
          type: 'relation',
          collectionId: modelos.id,
          required: true,
          maxSelect: 1,
        },
        { name: 'conteudo_contrato', type: 'editor' },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['rascunho', 'assinado', 'vigente', 'encerrado', 'cancelado'],
        },
        { name: 'data_assinatura', type: 'date' },
        { name: 'data_inicio', type: 'date' },
        { name: 'data_fim', type: 'date' },
        { name: 'created_by', type: 'relation', collectionId: '_pb_users_auth_', maxSelect: 1 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        "CREATE UNIQUE INDEX idx_contratos_numero_controle ON contratos (numero_controle) WHERE numero_controle != ''",
        'CREATE INDEX idx_contratos_status ON contratos (status)',
        'CREATE INDEX idx_contratos_proposta_id ON contratos (proposta_id)',
      ],
    })
    app.save(contratos)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('contratos'))
    app.delete(app.findCollectionByNameOrId('modelos_contrato'))
  },
)
