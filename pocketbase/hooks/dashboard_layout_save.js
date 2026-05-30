routerAdd(
  'POST',
  '/backend/v1/dashboard/salvar-layout',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Não autorizado')

    const body = e.requestInfo().body || {}
    let dash
    try {
      dash = $app.findFirstRecordByData('dashboards', 'usuario_id', userId)
    } catch (_) {
      const col = $app.findCollectionByNameOrId('dashboards')
      dash = new Record(col)
      dash.set('usuario_id', userId)
      dash.set('nome', 'Meu Dashboard')
    }

    dash.set('widgets', body.widgets || [])
    if (body.filtros) dash.set('filtros_personalizados', body.filtros)
    if (body.layout) dash.set('layout', body.layout)

    $app.save(dash)
    return e.json(200, dash)
  },
  $apis.requireAuth(),
)
