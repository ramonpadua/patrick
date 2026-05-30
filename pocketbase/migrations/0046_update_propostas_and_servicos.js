migrate(
  (app) => {
    const propostas = app.findCollectionByNameOrId('propostas')
    propostas.fields.add(new EditorField({ name: 'condicoes_gerais_customizadas' }))
    app.save(propostas)

    const proposta_servicos = app.findCollectionByNameOrId('proposta_servicos')
    proposta_servicos.fields.add(
      new RelationField({
        name: 'unidade_medida_id',
        collectionId: app.findCollectionByNameOrId('unidades_medida').id,
        maxSelect: 1,
      }),
    )
    app.save(proposta_servicos)
  },
  (app) => {
    const propostas = app.findCollectionByNameOrId('propostas')
    propostas.fields.removeByName('condicoes_gerais_customizadas')
    app.save(propostas)

    const proposta_servicos = app.findCollectionByNameOrId('proposta_servicos')
    proposta_servicos.fields.removeByName('unidade_medida_id')
    app.save(proposta_servicos)
  },
)
