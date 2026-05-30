migrate(
  (app) => {
    const propostas = app.findCollectionByNameOrId('propostas')
    propostas.fields.add(new NumberField({ name: 'valor_total_calculado' }))
    propostas.fields.add(new NumberField({ name: 'valor_total_ajustado' }))
    propostas.fields.add(new EditorField({ name: 'observacoes_internas' }))
    propostas.fields.add(new EditorField({ name: 'observacoes_cliente' }))
    propostas.fields.add(new NumberField({ name: 'versao' }))
    try {
      const ml = app.findCollectionByNameOrId('margens_lucro')
      propostas.fields.add(
        new RelationField({ name: 'margem_lucro_id', collectionId: ml.id, maxSelect: 1 }),
      )
    } catch (e) {}
    app.save(propostas)

    const pServicos = new Collection({
      name: 'proposta_servicos',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'proposta_id',
          type: 'relation',
          required: true,
          collectionId: propostas.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'servico_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('servicos').id,
          maxSelect: 1,
        },
        { name: 'quantidade', type: 'number', required: true },
        { name: 'valor_unitario_base', type: 'number', required: true },
        { name: 'valor_total_item', type: 'number', required: true },
        { name: 'fatores_aplicados_json', type: 'json' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(pServicos)

    const pDespesas = new Collection({
      name: 'proposta_despesas',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'proposta_id',
          type: 'relation',
          required: true,
          collectionId: propostas.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'custo_operacional_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('custos_operacionais').id,
          maxSelect: 1,
        },
        { name: 'quantidade', type: 'number', required: true },
        { name: 'valor_unitario', type: 'number', required: true },
        { name: 'valor_total_despesa', type: 'number', required: true },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(pDespesas)

    const pFatores = new Collection({
      name: 'proposta_fatores',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'proposta_id',
          type: 'relation',
          required: true,
          collectionId: propostas.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'fator_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('fatores_multiplicacao').id,
          maxSelect: 1,
        },
        {
          name: 'nivel_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('niveis_fator').id,
          maxSelect: 1,
        },
        { name: 'multiplicador', type: 'number', required: true },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(pFatores)

    const pImpostos = new Collection({
      name: 'proposta_impostos_taxas',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'proposta_id',
          type: 'relation',
          required: true,
          collectionId: propostas.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'imposto_taxa_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('impostos_taxas').id,
          maxSelect: 1,
        },
        { name: 'porcentagem', type: 'number', required: true },
        { name: 'valor_calculado', type: 'number', required: true },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(pImpostos)

    const hist = new Collection({
      name: 'historico_proposta_precificacao',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'proposta_id',
          type: 'relation',
          required: true,
          collectionId: propostas.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'usuario_id',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        { name: 'campo_ajustado', type: 'text', required: true },
        { name: 'valor_anterior', type: 'number' },
        { name: 'valor_novo', type: 'number', required: true },
        { name: 'justificativa', type: 'text', required: true },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(hist)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('historico_proposta_precificacao'))
    app.delete(app.findCollectionByNameOrId('proposta_impostos_taxas'))
    app.delete(app.findCollectionByNameOrId('proposta_fatores'))
    app.delete(app.findCollectionByNameOrId('proposta_despesas'))
    app.delete(app.findCollectionByNameOrId('proposta_servicos'))

    const propostas = app.findCollectionByNameOrId('propostas')
    propostas.fields.removeByName('valor_total_calculado')
    propostas.fields.removeByName('valor_total_ajustado')
    propostas.fields.removeByName('observacoes_internas')
    propostas.fields.removeByName('observacoes_cliente')
    propostas.fields.removeByName('versao')
    propostas.fields.removeByName('margem_lucro_id')
    app.save(propostas)
  },
)
