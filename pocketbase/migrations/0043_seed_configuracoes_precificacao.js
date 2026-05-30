migrate(
  (app) => {
    const umCol = app.findCollectionByNameOrId('unidades_medida')

    const seedUM = (nome, simbolo, descricao) => {
      try {
        app.findFirstRecordByData('unidades_medida', 'nome', nome)
        return
      } catch (_) {}
      const rec = new Record(umCol)
      rec.set('nome', nome)
      rec.set('simbolo', simbolo)
      rec.set('descricao', descricao)
      rec.set('ativo', true)
      app.save(rec)
    }
    seedUM('Hora', 'h', 'Hora técnica trabalhada')
    seedUM('Diária', 'd', 'Diária de trabalho')
    seedUM('Quilômetro', 'km', 'Quilômetro rodado')
    seedUM('Metro Quadrado', 'm²', 'Área em metros quadrados')

    const coCol = app.findCollectionByNameOrId('custos_operacionais')
    const seedCO = (nome, tipo, valor, umNome) => {
      try {
        app.findFirstRecordByData('custos_operacionais', 'nome', nome)
        return
      } catch (_) {}
      const rec = new Record(coCol)
      rec.set('nome', nome)
      rec.set('tipo', tipo)
      rec.set('valor', valor)
      rec.set('ativo', true)
      if (umNome) {
        try {
          const um = app.findFirstRecordByData('unidades_medida', 'nome', umNome)
          rec.set('unidade_medida_id', um.id)
        } catch (_) {}
      }
      app.save(rec)
    }
    seedCO('Hora Técnica Engenheiro', 'hora_tecnica', 150, 'Hora')
    seedCO('Deslocamento Carro', 'deslocamento', 1.5, 'Quilômetro')
    seedCO('Diária Hospedagem', 'hospedagem', 250, 'Diária')
    seedCO('Diária Alimentação', 'alimentacao', 80, 'Diária')

    const fmCol = app.findCollectionByNameOrId('fatores_multiplicacao')
    const nfCol = app.findCollectionByNameOrId('niveis_fator')
    const seedFM = (nome, niveis) => {
      let fmId
      try {
        const fm = app.findFirstRecordByData('fatores_multiplicacao', 'nome', nome)
        fmId = fm.id
      } catch (_) {
        const rec = new Record(fmCol)
        rec.set('nome', nome)
        rec.set('ativo', true)
        app.save(rec)
        fmId = rec.id
      }
      for (const n of niveis) {
        try {
          app.findFirstRecordByFilter('niveis_fator', 'fator_id = {:fid} && nome = {:nome}', {
            fid: fmId,
            nome: n.nome,
          })
        } catch (_) {
          const rec = new Record(nfCol)
          rec.set('fator_id', fmId)
          rec.set('nome', n.nome)
          rec.set('multiplicador', n.multiplicador)
          app.save(rec)
        }
      }
    }
    seedFM('Complexidade', [
      { nome: 'Baixa', multiplicador: 1.0 },
      { nome: 'Média', multiplicador: 1.2 },
      { nome: 'Alta', multiplicador: 1.5 },
    ])
    seedFM('Urgência', [
      { nome: 'Normal', multiplicador: 1.0 },
      { nome: 'Urgente', multiplicador: 1.3 },
    ])

    const mlCol = app.findCollectionByNameOrId('margens_lucro')
    const seedML = (nome, pct, tipo) => {
      try {
        app.findFirstRecordByData('margens_lucro', 'nome', nome)
        return
      } catch (_) {}
      const rec = new Record(mlCol)
      rec.set('nome', nome)
      rec.set('porcentagem', pct)
      rec.set('tipo_cliente', tipo)
      rec.set('ativo', true)
      app.save(rec)
    }
    seedML('Margem Padrão PJ', 30, 'PJ')
    seedML('Margem Padrão PF', 25, 'PF')

    const itCol = app.findCollectionByNameOrId('impostos_taxas')
    const seedIT = (nome, pct, tipo) => {
      try {
        app.findFirstRecordByData('impostos_taxas', 'nome', nome)
        return
      } catch (_) {}
      const rec = new Record(itCol)
      rec.set('nome', nome)
      rec.set('porcentagem', pct)
      rec.set('tipo', tipo)
      rec.set('ativo', true)
      app.save(rec)
    }
    seedIT('ISS', 5, 'imposto')
    seedIT('Taxa Administrativa', 10, 'taxa_administrativa')
    seedIT('Contingência', 5, 'contingencia')
  },
  (app) => {},
)
