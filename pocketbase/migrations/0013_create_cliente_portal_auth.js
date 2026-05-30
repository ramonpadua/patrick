migrate(
  (app) => {
    const portalAccess = new Collection({
      name: 'cliente_portal_access',
      type: 'auth',
      listRule: 'id = @request.auth.id',
      viewRule: 'id = @request.auth.id',
      createRule: null,
      updateRule: 'id = @request.auth.id',
      deleteRule: null,
      fields: [
        {
          name: 'cliente_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('clientes').id,
          maxSelect: 1,
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['ativo', 'inativo', 'suspenso'],
        },
      ],
    })
    app.save(portalAccess)

    const notificacoes = new Collection({
      name: 'notificacoes_cliente',
      type: 'base',
      listRule: 'cliente_id = @request.auth.cliente_id',
      viewRule: 'cliente_id = @request.auth.cliente_id',
      createRule: null,
      updateRule: 'cliente_id = @request.auth.cliente_id',
      deleteRule: null,
      fields: [
        {
          name: 'cliente_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('clientes').id,
          maxSelect: 1,
        },
        { name: 'titulo', type: 'text', required: true },
        { name: 'mensagem', type: 'text', required: true },
        { name: 'lida', type: 'bool', required: false },
        {
          name: 'tipo',
          type: 'select',
          required: true,
          values: ['documento', 'status', 'evento', 'prazo'],
        },
        { name: 'link', type: 'text', required: false },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(notificacoes)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('notificacoes_cliente'))
    app.delete(app.findCollectionByNameOrId('cliente_portal_access'))
  },
)
