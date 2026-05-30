routerAdd(
  'GET',
  '/backend/v1/dashboard/widgets/{type}',
  (e) => {
    const type = e.request.pathValue('type')
    const q = e.requestInfo().query
    const startDate = q['startDate'] || ''
    const endDate = q['endDate'] || ''
    const clienteId = q['clienteId'] || ''
    const userId = e.auth?.id

    let dateFilter = ''
    if (startDate && endDate) {
      dateFilter = `created >= '${startDate} 00:00:00.000Z' && created <= '${endDate} 23:59:59.999Z'`
    }

    const buildFilter = (baseFilter) => {
      let f = baseFilter
      if (dateFilter) f += (f ? ' && ' : '') + dateFilter
      if (clienteId) f += (f ? ' && ' : '') + `cliente_id = '${clienteId}'`
      return f
    }

    switch (type) {
      case 'clientes': {
        const all = $app.findRecordsByFilter('clientes', '1=1', '', 10000, 0)
        const ativos = all.filter((c) => c.getString('status') === 'ativo').length
        const inativos = all.filter((c) => c.getString('status') === 'inativo').length
        return e.json(200, { total: all.length, ativos, inativos })
      }
      case 'financeiro': {
        const f = buildFilter('1=1')
        const records = $app.findRecordsByFilter('financeiro', f, 'data_vencimento', 1000, 0)
        let receitas = 0
        let despesas = 0
        const chart = []
        records.forEach((r) => {
          const v = r.getFloat('valor')
          const t = r.getString('tipo')
          if (t === 'receita') receitas += v
          if (t === 'despesa') despesas += v
          chart.push({
            data: r.getString('data_vencimento').substring(0, 10),
            valor: t === 'receita' ? v : -v,
          })
        })
        return e.json(200, {
          receitas,
          despesas,
          saldo: receitas - despesas,
          chart: chart.slice(-10),
        })
      }
      case 'projetos_ativos': {
        const f = buildFilter("status = 'em_execucao'")
        const all = $app.findRecordsByFilter('ordens_servico', f, '-created', 1000, 0)
        const recentes = all.slice(0, 5)
        $apis.enrichRecords(e, recentes, 'cliente_id')
        return e.json(200, { total: all.length, recentes })
      }
      case 'projetos_concluidos': {
        const period = q['period'] || ''
        let customDateFilter = dateFilter
        if (period) {
          const now = new Date()
          let start = new Date()
          if (period === 'Dia') start.setDate(now.getDate() - 1)
          if (period === 'Semana') start.setDate(now.getDate() - 7)
          if (period === 'Mês') start.setMonth(now.getMonth() - 1)
          if (period === 'Ano') start.setFullYear(now.getFullYear() - 1)
          if (period !== 'Todos') customDateFilter = `created >= '${start.toISOString()}'`
        }

        let f = "status = 'concluida'"
        if (customDateFilter) f += ' && ' + customDateFilter
        if (clienteId) f += ` && cliente_id = '${clienteId}'`

        const all = $app.findRecordsByFilter('ordens_servico', f, '', 1000, 0)
        return e.json(200, { total: all.length })
      }
      case 'prazos': {
        const f = buildFilter(
          "(status = 'planejamento' || status = 'em_execucao') && data_fim_previsto != ''",
        )
        const records = $app.findRecordsByFilter('ordens_servico', f, 'data_fim_previsto', 10, 0)
        $apis.enrichRecords(e, records, 'cliente_id')
        return e.json(200, { itens: records })
      }
      case 'agenda': {
        let f = `data_hora >= '${new Date().toISOString().split('T')[0]} 00:00:00.000Z' && responsavel_id = '${userId}'`
        if (clienteId) f += ` && cliente_id = '${clienteId}'`
        const records = $app.findRecordsByFilter('eventos', f, 'data_hora', 5, 0)
        $apis.enrichRecords(e, records, 'cliente_id')
        return e.json(200, { eventos: records })
      }
      case 'tarefas': {
        let f = `responsavel_id = '${userId}' && status != 'concluido'`
        if (clienteId) f += ` && ordem_servico_id.cliente_id = '${clienteId}'`
        const records = $app.findRecordsByFilter('projetos_crm', f, 'data_vencimento', 10, 0)
        $apis.enrichRecords(e, records, 'ordem_servico_id.cliente_id')
        return e.json(200, { tarefas: records })
      }
      case 'performance': {
        const propFilter = buildFilter('1=1')
        const propostas = $app.findRecordsByFilter('propostas', propFilter, 'created', 1000, 0)
        const contratos = $app.findRecordsByFilter('contratos', propFilter, 'created', 1000, 0)
        const os = $app.findRecordsByFilter('ordens_servico', propFilter, 'created', 1000, 0)

        const vendasChart = [
          { name: 'Propostas', total: propostas.length },
          { name: 'Contratos', total: contratos.length },
          { name: 'Ordens', total: os.length },
        ]

        return e.json(200, { funil: vendasChart })
      }
      default:
        return e.badRequestError('Widget desconhecido')
    }
  },
  $apis.requireAuth(),
)
