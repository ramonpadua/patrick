migrate(
  (app) => {
    const collection = new Collection({
      name: 'relatorios_agendados',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'tipo_relatorio',
          type: 'select',
          required: true,
          values: ['vendas', 'servicos', 'conversao', 'financeiro', 'cliente', 'servico'],
          maxSelect: 1,
        },
        {
          name: 'frequencia',
          type: 'select',
          required: true,
          values: ['diaria', 'semanal', 'mensal'],
          maxSelect: 1,
        },
        { name: 'data_inicio', type: 'date', required: false },
        { name: 'data_fim', type: 'date', required: false },
        { name: 'email_destinatario', type: 'email', required: true },
        { name: 'proximo_envio', type: 'date', required: true },
        {
          name: 'created_by',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('relatorios_agendados')
    app.delete(collection)
  },
)
