routerAdd(
  'GET',
  '/backend/v1/cliente/{id}/dados-completos',
  (e) => {
    const id = e.request.pathValue('id')
    let cliente
    try {
      cliente = $app.findRecordById('clientes', id)
    } catch (_) {
      return e.notFoundError('Cliente não encontrado')
    }

    let rep = null
    let contato = null

    try {
      rep = $app.findFirstRecordByFilter(
        'representante_legal',
        'cliente_id = {:id} && ativo = true',
        { id: id },
      )
    } catch (_) {}

    try {
      contato = $app.findFirstRecordByFilter(
        'pessoa_contato',
        'cliente_id = {:id} && ativo = true',
        { id: id },
      )
    } catch (_) {}

    return e.json(200, {
      cliente: cliente,
      representante_legal: rep,
      pessoa_contato: contato,
    })
  },
  $apis.requireAuth(),
)
