migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    const cat = app.findCollectionByNameOrId('categorias_usuario')
    users.fields.add(
      new RelationField({
        name: 'categoria_id',
        collectionId: cat.id,
        maxSelect: 1,
        cascadeDelete: false,
      }),
    )
    app.save(users)
  },
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    users.fields.removeByName('categoria_id')
    app.save(users)
  },
)
