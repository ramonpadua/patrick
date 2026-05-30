onRecordCreate((e) => {
  if (!e.record.getInt('codigo_cliente')) {
    try {
      const records = $app.findRecordsByFilter(
        'clientes',
        'codigo_cliente > 0',
        '-codigo_cliente',
        1,
        0,
      )
      if (records && records.length > 0) {
        const max = records[0].getInt('codigo_cliente')
        e.record.set('codigo_cliente', max + 1)
      } else {
        e.record.set('codigo_cliente', 1)
      }
    } catch (_) {
      e.record.set('codigo_cliente', 1)
    }
  }
  e.next()
}, 'clientes')
