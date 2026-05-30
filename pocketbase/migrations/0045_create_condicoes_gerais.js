migrate(
  (app) => {
    const condicoes_gerais = new Collection({
      name: 'condicoes_gerais',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'titulo', type: 'text', required: true },
        { name: 'conteudo', type: 'editor', required: true },
        {
          name: 'categorias_vinculadas',
          type: 'relation',
          required: false,
          collectionId: app.findCollectionByNameOrId('categoria_servico').id,
          maxSelect: 999,
        },
        { name: 'ativo', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(condicoes_gerais)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('condicoes_gerais'))
  },
)
