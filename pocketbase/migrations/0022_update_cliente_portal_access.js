migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('cliente_portal_access')
    if (!col.fields.getByName('ultimo_acesso')) {
      col.fields.add(new DateField({ name: 'ultimo_acesso' }))
    }
    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('cliente_portal_access')
    col.fields.removeByName('ultimo_acesso')
    app.save(col)
  },
)
