routerAdd(
  'GET',
  '/backend/v1/relatorios/servicos',
  (e) => {
    const auth = e.auth
    if (!auth) return e.unauthorizedError('Not authenticated')

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const audit = new Record(auditCol)
      audit.set('event_name', 'view_report_servicos')
      audit.set('user_id', auth.id)
      $app.save(audit)
    } catch (err) {}

    const os = $app.findRecordsByFilter('ordens_servico', '1=1', '-created', 5000, 0)

    let total = 0
    const statusCount = {}
    const mensal = {}

    os.forEach((o) => {
      total++
      const status = o.getString('status')
      const date = o.getString('created')
      const month = date ? date.substring(0, 7) : 'N/A'

      statusCount[status] = (statusCount[status] || 0) + 1

      if (month !== 'N/A') {
        if (!mensal[month]) mensal[month] = { month, count: 0 }
        mensal[month].count++
      }
    })

    const mensalArray = Object.values(mensal).sort((a, b) => a.month.localeCompare(b.month))

    return e.json(200, {
      total,
      statusCount,
      mensal: mensalArray,
    })
  },
  $apis.requireAuth(),
)
