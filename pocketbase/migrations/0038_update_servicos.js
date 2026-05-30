migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('servicos')
    col.fields.add(
      new RelationField({
        name: 'categoria_id',
        collectionId: app.findCollectionByNameOrId('categoria_servico').id,
        required: false,
        maxSelect: 1,
      }),
    )
    col.fields.add(
      new SelectField({
        name: 'tipo_precificacao',
        values: ['valor_padrao', 'dinamica'],
        required: false,
      }),
    )
    col.fields.add(new NumberField({ name: 'valor_padrao' }))
    col.fields.add(new NumberField({ name: 'custo_base' }))
    col.fields.add(new NumberField({ name: 'margem_lucro' }))
    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('servicos')
    col.fields.removeByName('categoria_id')
    col.fields.removeByName('tipo_precificacao')
    col.fields.removeByName('valor_padrao')
    col.fields.removeByName('custo_base')
    col.fields.removeByName('margem_lucro')
    app.save(col)
  },
)
