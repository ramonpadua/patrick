migrate(
  (app) => {
    const unidades_medida = new Collection({
      name: 'unidades_medida',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.cargo = 'administrador'",
      updateRule: "@request.auth.cargo = 'administrador'",
      deleteRule: "@request.auth.cargo = 'administrador'",
      fields: [
        { name: 'nome', type: 'text', required: true },
        { name: 'simbolo', type: 'text', required: true },
        { name: 'descricao', type: 'text' },
        { name: 'ativo', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_unidades_medida_nome ON unidades_medida (nome)'],
    })
    app.save(unidades_medida)

    const custos_operacionais = new Collection({
      name: 'custos_operacionais',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.cargo = 'administrador'",
      updateRule: "@request.auth.cargo = 'administrador'",
      deleteRule: "@request.auth.cargo = 'administrador'",
      fields: [
        { name: 'nome', type: 'text', required: true },
        {
          name: 'tipo',
          type: 'select',
          required: true,
          values: [
            'hora_tecnica',
            'deslocamento',
            'hospedagem',
            'alimentacao',
            'custo_fixo',
            'outro',
          ],
          maxSelect: 1,
        },
        { name: 'valor', type: 'number', required: true },
        {
          name: 'unidade_medida_id',
          type: 'relation',
          collectionId: unidades_medida.id,
          maxSelect: 1,
        },
        { name: 'descricao', type: 'text' },
        { name: 'ativo', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_custos_operacionais_nome ON custos_operacionais (nome)'],
    })
    app.save(custos_operacionais)

    const fatores_multiplicacao = new Collection({
      name: 'fatores_multiplicacao',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.cargo = 'administrador'",
      updateRule: "@request.auth.cargo = 'administrador'",
      deleteRule: "@request.auth.cargo = 'administrador'",
      fields: [
        { name: 'nome', type: 'text', required: true },
        { name: 'descricao', type: 'text' },
        { name: 'ativo', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_fatores_multiplicacao_nome ON fatores_multiplicacao (nome)',
      ],
    })
    app.save(fatores_multiplicacao)

    const niveis_fator = new Collection({
      name: 'niveis_fator',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.cargo = 'administrador'",
      updateRule: "@request.auth.cargo = 'administrador'",
      deleteRule: "@request.auth.cargo = 'administrador'",
      fields: [
        {
          name: 'fator_id',
          type: 'relation',
          required: true,
          collectionId: fatores_multiplicacao.id,
          maxSelect: 1,
          cascadeDelete: true,
        },
        { name: 'nome', type: 'text', required: true },
        { name: 'multiplicador', type: 'number', required: true },
        { name: 'descricao', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(niveis_fator)

    const margens_lucro = new Collection({
      name: 'margens_lucro',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.cargo = 'administrador'",
      updateRule: "@request.auth.cargo = 'administrador'",
      deleteRule: "@request.auth.cargo = 'administrador'",
      fields: [
        { name: 'nome', type: 'text', required: true },
        { name: 'porcentagem', type: 'number', required: true },
        {
          name: 'tipo_cliente',
          type: 'select',
          required: true,
          values: ['PF', 'PJ', 'ambos'],
          maxSelect: 1,
        },
        { name: 'descricao', type: 'text' },
        { name: 'ativo', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_margens_lucro_nome ON margens_lucro (nome)'],
    })
    app.save(margens_lucro)

    const impostos_taxas = new Collection({
      name: 'impostos_taxas',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.cargo = 'administrador'",
      updateRule: "@request.auth.cargo = 'administrador'",
      deleteRule: "@request.auth.cargo = 'administrador'",
      fields: [
        { name: 'nome', type: 'text', required: true },
        { name: 'porcentagem', type: 'number', required: true },
        {
          name: 'tipo',
          type: 'select',
          required: true,
          values: ['imposto', 'taxa_administrativa', 'contingencia', 'outro'],
          maxSelect: 1,
        },
        { name: 'descricao', type: 'text' },
        { name: 'ativo', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_impostos_taxas_nome ON impostos_taxas (nome)'],
    })
    app.save(impostos_taxas)

    const historico_configuracao = new Collection({
      name: 'historico_configuracao',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        {
          name: 'usuario_id',
          type: 'relation',
          required: false,
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        {
          name: 'tipo_configuracao',
          type: 'select',
          required: true,
          values: ['unidade_medida', 'custo_operacional', 'fator', 'margem', 'imposto'],
          maxSelect: 1,
        },
        {
          name: 'operacao',
          type: 'select',
          required: true,
          values: ['criar', 'editar', 'deletar'],
          maxSelect: 1,
        },
        { name: 'valor_anterior', type: 'json' },
        { name: 'valor_novo', type: 'json' },
        { name: 'justificativa', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(historico_configuracao)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('historico_configuracao'))
    app.delete(app.findCollectionByNameOrId('impostos_taxas'))
    app.delete(app.findCollectionByNameOrId('margens_lucro'))
    app.delete(app.findCollectionByNameOrId('niveis_fator'))
    app.delete(app.findCollectionByNameOrId('fatores_multiplicacao'))
    app.delete(app.findCollectionByNameOrId('custos_operacionais'))
    app.delete(app.findCollectionByNameOrId('unidades_medida'))
  },
)
