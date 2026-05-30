migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    let adminId = null

    try {
      const existing = app.findAuthRecordByEmail('_pb_users_auth_', 'patrick.cravo@hotmail.com')
      adminId = existing.id
    } catch (_) {
      const record = new Record(users)
      record.setEmail('patrick.cravo@hotmail.com')
      record.setPassword('Skip@Pass')
      record.setVerified(true)
      record.set('name', 'Admin')
      app.save(record)
      adminId = record.id
    }

    const clientes = app.findCollectionByNameOrId('clientes')

    try {
      app.findFirstRecordByData('clientes', 'cpf_cnpj', '000.000.000-00')
    } catch (_) {
      const c1 = new Record(clientes)
      c1.set('tipo', 'PF')
      c1.set('nome', 'João da Silva')
      c1.set('cpf_cnpj', '000.000.000-00')
      c1.set('email', 'joao@exemplo.com')
      c1.set('telefone', '(11) 99999-9999')
      c1.set('cep', '01001-000')
      c1.set('endereco', 'Praça da Sé, s/n')
      c1.set('bairro', 'Sé')
      c1.set('cidade', 'São Paulo')
      c1.set('estado', 'SP')
      c1.set('status', 'ativo')
      c1.set('created_by', adminId)
      app.save(c1)

      const subcadastros = app.findCollectionByNameOrId('subcadastros')
      const s1 = new Record(subcadastros)
      s1.set('cliente_id', c1.id)
      s1.set('tipo', 'imóvel_urbano')
      s1.set('descricao', 'Casa Principal')
      s1.set('cep', '01001-000')
      s1.set('endereco', 'Praça da Sé, 100')
      s1.set('bairro', 'Sé')
      s1.set('cidade', 'São Paulo')
      s1.set('estado', 'SP')
      s1.set('area_m2', 150)
      s1.set('created_by', adminId)
      app.save(s1)
    }

    try {
      app.findFirstRecordByData('clientes', 'cpf_cnpj', '00.000.000/0001-00')
    } catch (_) {
      const c2 = new Record(clientes)
      c2.set('tipo', 'PJ')
      c2.set('nome', 'Empresa Exemplo LTDA')
      c2.set('cpf_cnpj', '00.000.000/0001-00')
      c2.set('email', 'contato@empresa.com')
      c2.set('telefone', '(11) 3333-3333')
      c2.set('cep', '04538-132')
      c2.set('endereco', 'Av. Brigadeiro Faria Lima, 1000')
      c2.set('bairro', 'Itaim Bibi')
      c2.set('cidade', 'São Paulo')
      c2.set('estado', 'SP')
      c2.set('status', 'ativo')
      c2.set('created_by', adminId)
      app.save(c2)
    }
  },
  (app) => {
    // Revert logic is omitted to avoid accidentally deleting valid user data
  },
)
