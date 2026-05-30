migrate(
  (app) => {
    const servicos = app.findCollectionByNameOrId('servicos')

    const data = [
      {
        nome: 'Projeto Arquitetônico Residencial',
        categoria: 'projeto',
        descricao: 'Projeto completo de arquitetura para residências unifamiliares',
        valor_base: 5000,
        tempo_estimado_dias: 30,
        ativo: true,
      },
      {
        nome: 'Consultoria Ambiental Prévia',
        categoria: 'consultoria',
        descricao: 'Análise e laudo ambiental para viabilidade do terreno',
        valor_base: 2500,
        tempo_estimado_dias: 15,
        ativo: true,
      },
      {
        nome: 'Levantamento Topográfico Planialtimétrico',
        categoria: 'topografia',
        descricao: 'Medição de área e perfil planialtimétrico',
        valor_base: 1800,
        tempo_estimado_dias: 7,
        ativo: true,
      },
    ]

    for (let s of data) {
      try {
        app.findFirstRecordByData('servicos', 'nome', s.nome)
      } catch (_) {
        const record = new Record(servicos)
        record.set('nome', s.nome)
        record.set('categoria', s.categoria)
        record.set('descricao', s.descricao)
        record.set('valor_base', s.valor_base)
        record.set('tempo_estimado_dias', s.tempo_estimado_dias)
        record.set('ativo', s.ativo)
        try {
          const admin = app.findAuthRecordByEmail('_pb_users_auth_', 'patrick.cravo@hotmail.com')
          record.set('created_by', admin.id)
        } catch (_) {}
        app.save(record)
      }
    }
  },
  (app) => {},
)
