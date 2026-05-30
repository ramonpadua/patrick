migrate(
  (app) => {
    const catCol = app.findCollectionByNameOrId('categoria_servico')

    const categorias = [
      'Consultoria Ambiental',
      'Topografia',
      'Aerolevantamento',
      'Regularização Fundiária',
      'Avaliações',
      'Projeto',
      'Obra',
      'Outros',
    ]
    const catMap = {}

    categorias.forEach((c, idx) => {
      try {
        let record
        try {
          record = app.findFirstRecordByData('categoria_servico', 'nome', c)
        } catch (_) {
          record = new Record(catCol)
          record.set('nome', c)
          record.set('ativo', true)
          record.set('ordem', idx)
          app.save(record)
        }
        catMap[c.toLowerCase()] = record.id
      } catch (err) {
        console.log('Error seeding category', c, err)
      }
    })

    const servicos = app.findRecordsByFilter('servicos', "id != ''", '', 1000, 0)
    servicos.forEach((s) => {
      const catName = (s.getString('categoria') || 'outros').toLowerCase()
      let catId = catMap[catName]
      if (!catId) {
        catId = catMap['outros']
      }
      s.set('categoria_id', catId)
      s.set('tipo_precificacao', 'valor_padrao')
      s.set('valor_padrao', s.getFloat('valor_base'))
      app.saveNoValidate(s)
    })
  },
  (app) => {},
)
