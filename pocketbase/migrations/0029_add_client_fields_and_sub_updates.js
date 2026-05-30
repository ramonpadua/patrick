migrate(
  (app) => {
    const clientes = app.findCollectionByNameOrId('clientes')

    if (!clientes.fields.getByName('numero')) {
      clientes.fields.add(new TextField({ name: 'numero' }))
    }
    if (!clientes.fields.getByName('codigo_cliente')) {
      clientes.fields.add(new NumberField({ name: 'codigo_cliente' }))
    }
    if (!clientes.fields.getByName('updated_by')) {
      clientes.fields.add(
        new RelationField({
          name: 'updated_by',
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        }),
      )
    }
    app.save(clientes)

    const repLegal = app.findCollectionByNameOrId('representante_legal')
    if (!repLegal.fields.getByName('numero')) {
      repLegal.fields.add(new TextField({ name: 'numero' }))
    }
    app.save(repLegal)
  },
  (app) => {
    const clientes = app.findCollectionByNameOrId('clientes')
    clientes.fields.removeByName('numero')
    clientes.fields.removeByName('codigo_cliente')
    clientes.fields.removeByName('updated_by')
    app.save(clientes)

    const repLegal = app.findCollectionByNameOrId('representante_legal')
    repLegal.fields.removeByName('numero')
    app.save(repLegal)
  },
)
