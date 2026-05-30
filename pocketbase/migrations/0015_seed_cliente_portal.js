migrate((app) => {
  let clienteId = ''
  try {
    const cliente = app.findFirstRecordByData('clientes', 'email', 'cliente@example.com')
    clienteId = cliente.id
  } catch (_) {
    const colCliente = app.findCollectionByNameOrId('clientes')
    const cliente = new Record(colCliente)
    cliente.set('tipo', 'PF')
    cliente.set('nome', 'Cliente de Teste')
    cliente.set('cpf_cnpj', '11122233344')
    cliente.set('email', 'cliente@example.com')
    cliente.set('status', 'ativo')
    app.save(cliente)
    clienteId = cliente.id
  }

  try {
    app.findAuthRecordByEmail('cliente_portal_access', 'cliente@example.com')
  } catch (_) {
    const colAuth = app.findCollectionByNameOrId('cliente_portal_access')
    const auth = new Record(colAuth)
    auth.setEmail('cliente@example.com')
    auth.setPassword('Skip@Pass')
    auth.setVerified(true)
    auth.set('cliente_id', clienteId)
    auth.set('status', 'ativo')
    app.save(auth)
  }
})
