routerAdd(
  'GET',
  '/backend/v1/relatorios/conversao',
  (e) => {
    const auth = e.auth
    if (!auth) return e.unauthorizedError('Not authenticated')

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const audit = new Record(auditCol)
      audit.set('event_name', 'view_report_conversao')
      audit.set('user_id', auth.id)
      $app.save(audit)
    } catch (err) {}

    const propostas = $app.findRecordsByFilter('propostas', '1=1', '-created', 5000, 0)
    const contratos = $app.findRecordsByFilter('contratos', '1=1', '-created', 5000, 0)
    const os = $app.findRecordsByFilter('ordens_servico', '1=1', '-created', 5000, 0)

    const funil = [
      { etapa: 'Propostas', valor: propostas.length },
      { etapa: 'Contratos', valor: contratos.length },
      { etapa: 'Ordens de Serviço', valor: os.length },
    ]

    return e.json(200, { funil })
  },
  $apis.requireAuth(),
)
