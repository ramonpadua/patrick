migrate(
  (app) => {
    const updateRule = (colName, rule) => {
      try {
        const col = app.findCollectionByNameOrId(colName)
        col.listRule = rule
        col.viewRule = rule
        app.save(col)
      } catch (_) {}
    }

    updateRule(
      'clientes',
      "@request.auth.collectionName = 'users' || (@request.auth.collectionName = 'cliente_portal_access' && id = @request.auth.cliente_id)",
    )
    updateRule(
      'subcadastros',
      "@request.auth.collectionName = 'users' || (@request.auth.collectionName = 'cliente_portal_access' && cliente_id = @request.auth.cliente_id)",
    )
    updateRule(
      'propostas',
      "@request.auth.collectionName = 'users' || (@request.auth.collectionName = 'cliente_portal_access' && cliente_id = @request.auth.cliente_id)",
    )
    updateRule(
      'contratos',
      "@request.auth.collectionName = 'users' || (@request.auth.collectionName = 'cliente_portal_access' && cliente_id = @request.auth.cliente_id)",
    )
    updateRule(
      'ordens_servico',
      "@request.auth.collectionName = 'users' || (@request.auth.collectionName = 'cliente_portal_access' && cliente_id = @request.auth.cliente_id)",
    )
    updateRule(
      'projetos_crm',
      "@request.auth.collectionName = 'users' || (@request.auth.collectionName = 'cliente_portal_access' && ordem_servico_id.cliente_id = @request.auth.cliente_id)",
    )
    updateRule(
      'eventos',
      "@request.auth.collectionName = 'users' || (@request.auth.collectionName = 'cliente_portal_access' && cliente_id = @request.auth.cliente_id)",
    )
    updateRule(
      'financeiro',
      "@request.auth.collectionName = 'users' || (@request.auth.collectionName = 'cliente_portal_access' && cliente_id = @request.auth.cliente_id)",
    )
  },
  (app) => {
    const revertRule = (colName) => {
      try {
        const col = app.findCollectionByNameOrId(colName)
        col.listRule = "@request.auth.id != ''"
        col.viewRule = "@request.auth.id != ''"
        app.save(col)
      } catch (_) {}
    }

    ;[
      'clientes',
      'subcadastros',
      'propostas',
      'contratos',
      'ordens_servico',
      'projetos_crm',
      'eventos',
      'financeiro',
    ].forEach(revertRule)
  },
)
