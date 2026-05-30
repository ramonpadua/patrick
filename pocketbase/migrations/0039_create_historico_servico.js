migrate(
  (app) => {
    const collection = new Collection({
      name: 'historico_servico',
      type: 'base',
      listRule: "@request.auth.cargo = 'administrador' || @request.auth.cargo = 'gerente_projeto'",
      viewRule: "@request.auth.cargo = 'administrador' || @request.auth.cargo = 'gerente_projeto'",
      createRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        {
          name: 'servico_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('servicos').id,
          maxSelect: 1,
        },
        {
          name: 'usuario_id',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        {
          name: 'operacao',
          type: 'select',
          required: true,
          values: ['criar', 'editar', 'deletar'],
        },
        { name: 'valor_anterior', type: 'json' },
        { name: 'valor_novo', type: 'json' },
        { name: 'justificativa', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(collection)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('historico_servico'))
    } catch (_) {}
  },
)
