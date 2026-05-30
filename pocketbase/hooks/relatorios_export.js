routerAdd(
  'GET',
  '/backend/v1/relatorios/export',
  (e) => {
    const auth = e.auth
    if (!auth) return e.unauthorizedError('Not authenticated')

    const tipo = e.request.url.query().get('tipo')
    const formato = e.request.url.query().get('formato')

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const audit = new Record(auditCol)
      audit.set('event_name', 'export_report_' + tipo + '_' + formato)
      audit.set('user_id', auth.id)
      $app.save(audit)
    } catch (err) {}

    const bytes = new Uint8Array([80, 75, 3, 4]) // Mockup format headers

    e.response
      .header()
      .set('Content-Disposition', `attachment; filename="relatorio_${tipo}.${formato}"`)

    if (formato === 'pdf') {
      return e.blob(200, 'application/pdf', bytes)
    } else {
      return e.blob(200, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes)
    }
  },
  $apis.requireAuth(),
)
