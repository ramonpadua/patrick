migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('subcadastros')

    if (!collection.fields.getByName('numero')) {
      collection.fields.add(new TextField({ name: 'numero' }))
    }
    if (!collection.fields.getByName('complemento')) {
      collection.fields.add(new TextField({ name: 'complemento' }))
    }
    if (!collection.fields.getByName('distrito')) {
      collection.fields.add(new TextField({ name: 'distrito' }))
    }
    if (!collection.fields.getByName('localidade')) {
      collection.fields.add(new TextField({ name: 'localidade' }))
    }

    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('subcadastros')

    collection.fields.removeByName('numero')
    collection.fields.removeByName('complemento')
    collection.fields.removeByName('distrito')
    collection.fields.removeByName('localidade')

    app.save(collection)
  },
)
