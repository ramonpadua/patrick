routerAdd(
  'GET',
  '/backend/v1/ordens-servico',
  (e) => {
    const q = e.requestInfo().query
    const page = parseInt(q.page) || 1
    const perPage = parseInt(q.perPage) || 30
    const filter = q.filter || ''
    const sort = q.sort || '-created'
    const expand = q.expand || ''

    let records = []
    try {
      records = $app.findRecordsByFilter(
        'ordens_servico',
        filter,
        sort,
        perPage,
        (page - 1) * perPage,
      )
    } catch (err) {
      // Return empty array on filter errors
    }

    let total = 0
    try {
      total = $app.countRecords('ordens_servico', filter)
    } catch (err) {}

    if (expand) {
      $apis.enrichRecords(e, records, expand)
    } else {
      $apis.enrichRecords(e, records, '')
    }

    return e.json(200, {
      page: page,
      perPage: perPage,
      totalItems: total,
      totalPages: Math.ceil(total / perPage) || 1,
      items: records,
    })
  },
  $apis.requireAuth(),
)
