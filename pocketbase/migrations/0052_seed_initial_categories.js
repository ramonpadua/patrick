migrate(
  (app) => {
    const catCol = app.findCollectionByNameOrId('categorias_usuario')
    const roles = ['administrador', 'operacional', 'financeiro', 'gerente_projeto']

    const modules = [
      'Clientes',
      'Propostas',
      'Contratos',
      'OS',
      'Projetos',
      'Financeiro',
      'Administração',
    ]
    const fullPerms = {}
    modules.forEach((m) => (fullPerms[m] = ['Ver', 'Criar', 'Editar', 'Excluir']))

    const defaultPerms = {
      administrador: fullPerms,
      operacional: { Clientes: ['Ver', 'Criar'], OS: ['Ver', 'Editar'] },
      financeiro: { Clientes: ['Ver'], Financeiro: ['Ver', 'Criar', 'Editar', 'Excluir'] },
      gerente_projeto: {
        Projetos: ['Ver', 'Criar', 'Editar', 'Excluir'],
        OS: ['Ver', 'Criar', 'Editar'],
      },
    }

    for (const role of roles) {
      try {
        app.findFirstRecordByData('categorias_usuario', 'nome', role)
      } catch (_) {
        const rec = new Record(catCol)
        rec.set('nome', role)
        rec.set('permissoes', defaultPerms[role] || {})
        app.save(rec)
      }
    }

    const users = app.findRecordsByFilter('users', '1=1', '', 1000, 0)
    for (const u of users) {
      const cargo = u.getString('cargo')
      if (cargo) {
        try {
          const cat = app.findFirstRecordByData('categorias_usuario', 'nome', cargo)
          u.set('categoria_id', cat.id)
          u.set('permissoes', cat.get('permissoes'))
          app.save(u)
        } catch (_) {}
      }
    }
  },
  (app) => {
    // no-op
  },
)
