routerAdd(
  'POST',
  '/backend/v1/admin/aplicar-permissoes',
  (e) => {
    if (e.auth?.getString('cargo') !== 'administrador') return e.forbiddenError('Acesso negado')
    const body = e.requestInfo().body
    const matrix = body.matrix || {}

    for (const catId of Object.keys(matrix)) {
      try {
        const cat = $app.findRecordById('categorias_usuario', catId)
        cat.set('permissoes', matrix[catId])
        $app.save(cat)

        const users = $app.findRecordsByFilter('users', 'categoria_id = {:id}', '', 1000, 0, {
          id: catId,
        })
        for (let u of users) {
          u.set('permissoes', matrix[catId])
          $app.save(u)
        }
      } catch (err) {
        $app
          .logger()
          .error('Erro ao aplicar permissões na categoria', 'catId', catId, 'error', err.message)
      }
    }

    return e.json(200, { success: true })
  },
  $apis.requireAuth(),
)
