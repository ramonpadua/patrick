migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('configuracao_sistema')
    col.fields.add(new FileField({ name: 'arquivo', maxSelect: 1, maxSize: 5242880 }))
    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('configuracao_sistema')
    col.fields.removeByName('arquivo')
    app.save(col)
  },
)
