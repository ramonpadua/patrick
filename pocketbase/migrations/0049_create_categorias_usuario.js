migrate(
  (app) => {
    const collection = new Collection({
      name: 'categorias_usuario',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.cargo = 'administrador'",
      updateRule: "@request.auth.cargo = 'administrador'",
      deleteRule: "@request.auth.cargo = 'administrador'",
      fields: [
        { name: 'nome', type: 'text', required: true },
        { name: 'permissoes', type: 'json', required: false },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_cat_user_nome ON categorias_usuario (nome)'],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('categorias_usuario')
    app.delete(collection)
  },
)
