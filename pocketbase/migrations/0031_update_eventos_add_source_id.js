migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('eventos')
    col.fields.add(new TextField({ name: 'source_id' }))
    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('eventos')
    col.fields.removeByName('source_id')
    app.save(col)
  },
)
