routerAdd(
  'GET',
  '/backend/v1/dashboard',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Não autorizado')

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const log = new Record(auditCol)
      log.set('event_name', 'dashboard_viewed')
      log.set('user_id', userId)
      log.set('collection_name', 'dashboards')
      $app.saveNoValidate(log)
    } catch (err) {}

    try {
      const dash = $app.findFirstRecordByData('dashboards', 'usuario_id', userId)
      return e.json(200, dash)
    } catch (_) {
      return e.json(200, {
        widgets: [
          { id: 'clientes', type: 'clientes', span: 1, visible: true },
          { id: 'financeiro', type: 'financeiro', span: 1, visible: true },
          { id: 'projetos_concluidos', type: 'projetos_concluidos', span: 1, visible: true },
          { id: 'projetos_ativos', type: 'projetos_ativos', span: 2, visible: true },
          { id: 'prazos', type: 'prazos', span: 2, visible: true },
          { id: 'agenda', type: 'agenda', span: 1, visible: true },
          { id: 'tarefas', type: 'tarefas', span: 1, visible: true },
          { id: 'performance', type: 'performance', span: 2, visible: true },
        ],
        layout: 'grid',
      })
    }
  },
  $apis.requireAuth(),
)
