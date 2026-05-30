migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('clientes')

    col.fields.add(new TextField({ name: 'complemento' }))
    col.fields.add(new TextField({ name: 'representante_nome' }))
    col.fields.add(new TextField({ name: 'representante_cpf' }))
    col.fields.add(new EmailField({ name: 'representante_email' }))
    col.fields.add(new TextField({ name: 'representante_telefone' }))

    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('clientes')

    col.fields.removeByName('complemento')
    col.fields.removeByName('representante_nome')
    col.fields.removeByName('representante_cpf')
    col.fields.removeByName('representante_email')
    col.fields.removeByName('representante_telefone')

    app.save(col)
  },
)
