routerAdd(
  'GET',
  '/backend/v1/cliente-portal/dashboard',
  (e) => {
    const authRecord = e.auth
    if (!authRecord || authRecord.collection().name !== 'cliente_portal_access') {
      return e.unauthorizedError('Acesso negado')
    }

    const clienteId = authRecord.getString('cliente_id')

    const ordens = $app.findRecordsByFilter(
      'ordens_servico',
      `cliente_id = '${clienteId}'`,
      '-created',
      100,
      0,
    )

    let serviçosContratados = ordens.length
    let emAndamento = ordens.filter(
      (o) => o.getString('status') === 'em_execucao' || o.getString('status') === 'planejamento',
    ).length
    let concluidos = ordens.filter((o) => o.getString('status') === 'concluida').length

    const eventos = $app.findRecordsByFilter(
      'eventos',
      `cliente_id = '${clienteId}' && status = 'agendado'`,
      'data_hora',
      5,
      0,
    )

    $apis.enrichRecords(e, ordens, 'contrato_id', 'servicos_ids')

    const servicosAtivos = ordens
      .filter((o) => o.getString('status') !== 'concluida' && o.getString('status') !== 'cancelada')
      .slice(0, 5)

    return e.json(200, {
      resumo: {
        servicosContratados,
        emAndamento,
        concluidos,
        proximosPrazos: eventos.length,
      },
      servicosAtivos,
      eventos: eventos.map((ev) => ({
        id: ev.id,
        titulo: ev.getString('titulo'),
        descricao: ev.getString('descricao'),
        tipo: ev.getString('tipo'),
        data_hora: ev.getString('data_hora'),
      })),
    })
  },
  $apis.requireAuth(),
)
