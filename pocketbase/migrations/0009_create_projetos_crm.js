migrate(
  (app) => {
    const collection = new Collection({
      name: 'projetos_crm',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'ordem_servico_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('ordens_servico').id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'titulo', type: 'text', required: true },
        { name: 'descricao', type: 'text' },
        {
          name: 'responsavel_id',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          cascadeDelete: false,
          maxSelect: 1,
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['backlog', 'planejamento', 'em_andamento', 'aguardando_cliente', 'concluido'],
        },
        {
          name: 'prioridade',
          type: 'select',
          required: true,
          values: ['baixa', 'media', 'alta', 'critica'],
        },
        { name: 'data_vencimento', type: 'date' },
        { name: 'data_conclusao', type: 'date' },
        {
          name: 'documentos',
          type: 'file',
          maxSelect: 10,
          maxSize: 52428800,
          mimeTypes: [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'image/jpeg',
            'image/png',
            'application/zip',
          ],
        },
        { name: 'anotacoes', type: 'text' },
        {
          name: 'created_by',
          type: 'relation',
          required: false,
          collectionId: '_pb_users_auth_',
          cascadeDelete: false,
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_projetos_crm_status ON projetos_crm (status)',
        'CREATE INDEX idx_projetos_crm_prioridade ON projetos_crm (prioridade)',
        'CREATE INDEX idx_projetos_crm_os_id ON projetos_crm (ordem_servico_id)',
        'CREATE INDEX idx_projetos_crm_responsavel ON projetos_crm (responsavel_id)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('projetos_crm')
    app.delete(collection)
  },
)
