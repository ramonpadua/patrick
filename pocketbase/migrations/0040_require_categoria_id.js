migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('servicos')
    const field = col.fields.getByName('categoria_id')
    if (field) {
      field.required = true
      app.save(col)
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('servicos')
    const field = col.fields.getByName('categoria_id')
    if (field) {
      field.required = false
      app.save(col)
    }
  },
)
