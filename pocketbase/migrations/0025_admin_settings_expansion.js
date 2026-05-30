migrate(
  (app) => {
    const configCol = app.findCollectionByNameOrId('configuracao_sistema')
    if (!configCol.fields.getByName('categoria')) {
      configCol.fields.add(
        new SelectField({
          name: 'categoria',
          values: [
            'empresa',
            'aparencia',
            'email',
            'integracao',
            'seguranca',
            'notificacao',
            'relatorio',
            'backup',
          ],
        }),
      )
    }
    if (!configCol.fields.getByName('secao')) {
      configCol.fields.add(new TextField({ name: 'secao' }))
    }
    if (!configCol.fields.getByName('tipo_valor')) {
      configCol.fields.add(
        new SelectField({
          name: 'tipo_valor',
          values: ['string', 'number', 'boolean', 'json', 'color', 'file'],
        }),
      )
    }
    if (!configCol.fields.getByName('opcoes_validas')) {
      configCol.fields.add(new JSONField({ name: 'opcoes_validas' }))
    }
    if (!configCol.fields.getByName('valor_padrao')) {
      configCol.fields.add(new TextField({ name: 'valor_padrao' }))
    }
    if (!configCol.fields.getByName('requer_restart')) {
      configCol.fields.add(new BoolField({ name: 'requer_restart' }))
    }
    app.save(configCol)

    let templateEmailCol
    try {
      templateEmailCol = app.findCollectionByNameOrId('template_email')
    } catch (_) {
      templateEmailCol = new Collection({
        name: 'template_email',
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
            values: ['proposta', 'contrato', 'os', 'evento', 'financeiro', 'notificacao'],
          },
          { name: 'assunto', type: 'text', required: true },
          { name: 'corpo_html', type: 'editor', required: true },
          { name: 'rodape_html', type: 'text' },
          { name: 'variaveis_disponiveis', type: 'json' },
          { name: 'ativo', type: 'bool' },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
      })
      app.save(templateEmailCol)
    }

    let configSegCol
    try {
      configSegCol = app.findCollectionByNameOrId('configuracao_seguranca')
    } catch (_) {
      configSegCol = new Collection({
        name: 'configuracao_seguranca',
        type: 'base',
        listRule: "@request.auth.id != ''",
        viewRule: "@request.auth.id != ''",
        createRule: "@request.auth.cargo = 'administrador'",
        updateRule: "@request.auth.cargo = 'administrador'",
        deleteRule: "@request.auth.cargo = 'administrador'",
        fields: [
          { name: 'chave', type: 'text', required: true },
          { name: 'valor', type: 'text' },
          { name: 'descricao', type: 'text' },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
        indexes: ['CREATE UNIQUE INDEX idx_config_seg_chave ON configuracao_seguranca (chave)'],
      })
      app.save(configSegCol)
    }

    const defaultKeys = [
      { chave: 'senha_min_length', valor: '8', descricao: 'Tamanho mínimo da senha' },
      {
        chave: 'tentativas_login_max',
        valor: '5',
        descricao: 'Máximo de tentativas antes do bloqueio',
      },
      { chave: 'sessao_timeout_min', valor: '120', descricao: 'Timeout da sessão (minutos)' },
      { chave: 'exigir_2fa', valor: 'false', descricao: 'Exigir autenticação de dois fatores' },
      { chave: 'senha_requer_maiuscula', valor: 'true', descricao: 'Exigir letra maiúscula' },
      { chave: 'senha_requer_especial', valor: 'true', descricao: 'Exigir caractere especial' },
    ]

    for (const k of defaultKeys) {
      try {
        app.findFirstRecordByData('configuracao_seguranca', 'chave', k.chave)
      } catch (_) {
        const rec = new Record(configSegCol)
        rec.set('chave', k.chave)
        rec.set('valor', k.valor)
        rec.set('descricao', k.descricao)
        app.save(rec)
      }
    }
  },
  (app) => {
    const configCol = app.findCollectionByNameOrId('configuracao_sistema')
    configCol.fields.removeByName('categoria')
    configCol.fields.removeByName('secao')
    configCol.fields.removeByName('tipo_valor')
    configCol.fields.removeByName('opcoes_validas')
    configCol.fields.removeByName('valor_padrao')
    configCol.fields.removeByName('requer_restart')
    app.save(configCol)

    try {
      app.delete(app.findCollectionByNameOrId('template_email'))
    } catch (_) {}
    try {
      app.delete(app.findCollectionByNameOrId('configuracao_seguranca'))
    } catch (_) {}
  },
)
