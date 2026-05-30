migrate(
  (app) => {
    const collection = new Collection({
      name: 'dashboards',
      type: 'base',
      listRule: 'usuario_id = @request.auth.id',
      viewRule: 'usuario_id = @request.auth.id',
      createRule: "@request.auth.id != ''",
      updateRule: 'usuario_id = @request.auth.id',
      deleteRule: 'usuario_id = @request.auth.id',
      fields: [
        {
          name: 'usuario_id',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        { name: 'nome', type: 'text', required: true },
        { name: 'widgets', type: 'json' },
        { name: 'filtros_personalizados', type: 'json' },
        { name: 'layout', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_dashboards_usuario_id ON dashboards (usuario_id)'],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('dashboards')
    app.delete(collection)
  },
)
