routerAdd(
  'GET',
  '/backend/v1/relatorios/vendas',
  (e) => {
    const auth = e.auth
    if (!auth) return e.unauthorizedError('Not authenticated')

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const audit = new Record(auditCol)
      audit.set('event_name', 'view_report_vendas')
      audit.set('user_id', auth.id)
      $app.save(audit)
    } catch (err) {}

    const propostas = $app.findRecordsByFilter('propostas', '1=1', '-created', 5000, 0)

    let totalPropostas = 0
    let aceitas = 0
    let valorTotal = 0
    const statusCount = {}
    const mensal = {}

    propostas.forEach((p) => {
      totalPropostas++
      const status = p.getString('status')
      const valor = p.getFloat('valor_total')
      const date = p.getString('data_criacao') || p.getString('created')
      const month = date ? date.substring(0, 7) : 'N/A'

      statusCount[status] = (statusCount[status] || 0) + 1
      if (status === 'aceita') {
        aceitas++
        valorTotal += valor
      }

      if (month !== 'N/A') {
        if (!mensal[month]) mensal[month] = { month, count: 0, total: 0 }
        mensal[month].count++
        mensal[month].total += valor
      }
    })

    const mensalArray = Object.values(mensal).sort((a, b) => a.month.localeCompare(b.month))

    return e.json(200, {
      totalPropostas,
      aceitas,
      valorTotal,
      taxaConversao: totalPropostas > 0 ? (aceitas / totalPropostas) * 100 : 0,
      statusCount,
      mensal: mensalArray,
    })
  },
  $apis.requireAuth(),
)
