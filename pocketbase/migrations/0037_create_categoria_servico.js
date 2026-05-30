migrate(
  (app) => {
    const collection = new Collection({
      name: 'categoria_servico',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule:
        "@request.auth.cargo = 'administrador' || @request.auth.cargo = 'gerente_projeto'",
      updateRule:
        "@request.auth.cargo = 'administrador' || @request.auth.cargo = 'gerente_projeto'",
      deleteRule:
        "@request.auth.cargo = 'administrador' || @request.auth.cargo = 'gerente_projeto'",
      fields: [
        { name: 'nome', type: 'text', required: true },
        { name: 'descricao', type: 'text' },
        { name: 'ativo', type: 'bool' },
        { name: 'ordem', type: 'number' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_cat_serv_nome ON categoria_servico (nome)'],
    })
    app.save(collection)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('categoria_servico'))
    } catch (_) {}
  },
)
