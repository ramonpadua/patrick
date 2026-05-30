migrate(
  (app) => {
    // Add index for fast lookup of max code
    try {
      const col = app.findCollectionByNameOrId('clientes')
      col.addIndex('idx_clientes_codigo', false, 'codigo_cliente', '')
      app.save(col)
    } catch (err) {
      console.log('Error adding index', err)
    }

    // Find all clients that don't have a code assigned yet, ordered by creation
    const records = app.findRecordsByFilter(
      'clientes',
      'codigo_cliente = 0 || codigo_cliente = null',
      '+created',
      -1,
      0,
    )
    if (!records || records.length === 0) return

    let maxCode = 0
    try {
      const maxRecords = app.findRecordsByFilter(
        'clientes',
        'codigo_cliente > 0',
        '-codigo_cliente',
        1,
        0,
      )
      if (maxRecords && maxRecords.length > 0) {
        maxCode = maxRecords[0].getInt('codigo_cliente')
      }
    } catch (_) {}

    app.runInTransaction((txApp) => {
      for (const record of records) {
        maxCode++
        record.set('codigo_cliente', maxCode)
        txApp.saveNoValidate(record)
      }
    })
  },
  (app) => {
    try {
      const col = app.findCollectionByNameOrId('clientes')
      col.removeIndex('idx_clientes_codigo')
      app.save(col)
    } catch (err) {}
  },
)
