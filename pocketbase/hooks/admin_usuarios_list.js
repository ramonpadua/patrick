routerAdd(
  'GET',
  '/backend/v1/admin/usuarios',
  (e) => {
    if (e.auth?.getString('cargo') !== 'administrador') return e.forbiddenError('Acesso negado')
    const records = $app.findRecordsByFilter('users', '1=1', '-created', 1000, 0)
    return e.json(200, records)
  },
  $apis.requireAuth(),
)
