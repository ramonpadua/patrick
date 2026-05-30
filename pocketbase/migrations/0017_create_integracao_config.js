migrate(
  (app) => {
    const collection = new Collection({
      name: 'integracao_config',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: null,
      updateRule: "@request.auth.id != ''",
      deleteRule: null,
      fields: [
        {
          name: 'tipo',
          type: 'select',
          required: true,
          values: ['whatsapp', 'google_calendar', 'cep_api'],
          maxSelect: 1,
        },
        { name: 'api_key', type: 'text' },
        { name: 'api_secret', type: 'text' },
        { name: 'access_token', type: 'text' },
        { name: 'refresh_token', type: 'text' },
        { name: 'webhook_url', type: 'text' },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['ativo', 'inativo', 'erro'],
          maxSelect: 1,
        },
        { name: 'ultimo_teste', type: 'date' },
        { name: 'erro_mensagem', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_integracao_config_tipo ON integracao_config (tipo)',
        'CREATE INDEX idx_integracao_config_status ON integracao_config (status)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('integracao_config')
    app.delete(collection)
  },
)
