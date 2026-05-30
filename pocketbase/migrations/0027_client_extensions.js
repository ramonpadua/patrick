migrate(
  (app) => {
    const representanteLegal = new Collection({
      name: 'representante_legal',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'cliente_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('clientes').id,
          maxSelect: 1,
        },
        { name: 'nome', type: 'text', required: true },
        { name: 'cargo', type: 'text', required: false },
        { name: 'rg', type: 'text', required: false },
        { name: 'cpf', type: 'text', required: false },
        { name: 'telefone', type: 'text', required: false },
        { name: 'email', type: 'email', required: false },
        { name: 'cep', type: 'text', required: false },
        { name: 'endereco', type: 'text', required: false },
        { name: 'complemento', type: 'text', required: false },
        { name: 'bairro', type: 'text', required: false },
        { name: 'cidade', type: 'text', required: false },
        { name: 'estado', type: 'text', required: false },
        { name: 'ativo', type: 'bool', required: false },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_replegal_cliente_id ON representante_legal (cliente_id)',
        "CREATE UNIQUE INDEX idx_replegal_rg ON representante_legal (rg) WHERE rg != ''",
      ],
    })
    app.save(representanteLegal)

    const pessoaContato = new Collection({
      name: 'pessoa_contato',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'cliente_id',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('clientes').id,
          maxSelect: 1,
        },
        { name: 'nome', type: 'text', required: true },
        { name: 'cargo', type: 'text', required: false },
        { name: 'telefone', type: 'text', required: false },
        { name: 'email', type: 'email', required: false },
        { name: 'ativo', type: 'bool', required: false },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_pcontato_cliente_id ON pessoa_contato (cliente_id)'],
    })
    app.save(pessoaContato)

    const clientesCol = app.findCollectionByNameOrId('clientes')
    clientesCol.fields.add(
      new SelectField({
        name: 'tipo_pessoa_juridica',
        values: ['mei', 'pj', 'eireli', 'cooperativa'],
        maxSelect: 1,
      }),
    )
    clientesCol.fields.add(
      new RelationField({
        name: 'representante_legal_id',
        collectionId: representanteLegal.id,
        maxSelect: 1,
      }),
    )
    clientesCol.fields.add(
      new RelationField({
        name: 'pessoa_contato_id',
        collectionId: pessoaContato.id,
        maxSelect: 1,
      }),
    )
    app.save(clientesCol)
  },
  (app) => {
    const clientesCol = app.findCollectionByNameOrId('clientes')
    clientesCol.fields.removeByName('tipo_pessoa_juridica')
    clientesCol.fields.removeByName('representante_legal_id')
    clientesCol.fields.removeByName('pessoa_contato_id')
    app.save(clientesCol)

    app.delete(app.findCollectionByNameOrId('pessoa_contato'))
    app.delete(app.findCollectionByNameOrId('representante_legal'))
  },
)
