migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('users')
    const temaField = col.fields.getByName('tema')

    if (temaField) {
      temaField.values = ['light', 'dark', 'system']
      app.save(col)
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('users')
    const temaField = col.fields.getByName('tema')

    if (temaField) {
      temaField.values = ['light', 'dark']
      app.save(col)
    }
  },
)
