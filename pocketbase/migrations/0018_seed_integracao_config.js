migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('integracao_config')
    const tipos = ['whatsapp', 'google_calendar', 'cep_api']
    for (const t of tipos) {
      try {
        app.findFirstRecordByData('integracao_config', 'tipo', t)
      } catch (_) {
        const record = new Record(col)
        record.set('tipo', t)
        record.set('status', 'inativo')
        app.save(record)
      }
    }
  },
  (app) => {
    // no-op down
  },
)
