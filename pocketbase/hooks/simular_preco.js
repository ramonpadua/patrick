routerAdd(
  'POST',
  '/backend/v1/configuracoes/simular-preco',
  (e) => {
    const body = e.requestInfo().body || {}
    let custoBase = 0
    const breakdown = []

    if (body.custos && Array.isArray(body.custos)) {
      for (const c of body.custos) {
        if (!c.id || c.qtde <= 0) continue
        try {
          const rec = $app.findRecordById('custos_operacionais', c.id)
          const valor = rec.getFloat('valor')
          const total = valor * c.qtde
          custoBase += total
          breakdown.push({ tipo: 'Custo', nome: rec.getString('nome'), valor: total })
        } catch (_) {}
      }
    }

    let multiplicadorTotal = 1.0
    if (body.fatores_niveis && Array.isArray(body.fatores_niveis)) {
      for (const id of body.fatores_niveis) {
        try {
          const rec = $app.findRecordById('niveis_fator', id)
          const mult = rec.getFloat('multiplicador')
          multiplicadorTotal *= mult
          breakdown.push({ tipo: 'Fator', nome: rec.getString('nome'), multiplicador: mult })
        } catch (_) {}
      }
    }

    const subtotal = custoBase * multiplicadorTotal

    let pctMargem = 0
    let margemNome = ''
    if (body.margem_id) {
      try {
        const rec = $app.findRecordById('margens_lucro', body.margem_id)
        pctMargem = rec.getFloat('porcentagem') / 100.0
        margemNome = rec.getString('nome')
      } catch (_) {}
    }

    let pctImpostos = 0
    const impostosList = []
    if (body.impostos_ids && Array.isArray(body.impostos_ids)) {
      for (const id of body.impostos_ids) {
        try {
          const rec = $app.findRecordById('impostos_taxas', id)
          const pct = rec.getFloat('porcentagem') / 100.0
          pctImpostos += pct
          impostosList.push({ nome: rec.getString('nome'), pct: pct })
        } catch (_) {}
      }
    }

    let divisor = 1.0 - pctMargem - pctImpostos
    if (divisor <= 0.05) divisor = 0.05

    const precoFinal = subtotal / divisor

    const valorMargem = precoFinal * pctMargem
    if (margemNome) breakdown.push({ tipo: 'Margem', nome: margemNome, valor: valorMargem })

    let totalImpostos = 0
    for (const imp of impostosList) {
      const valorImp = precoFinal * imp.pct
      totalImpostos += valorImp
      breakdown.push({ tipo: 'Imposto/Taxa', nome: imp.nome, valor: valorImp })
    }

    return e.json(200, {
      custo_base: custoBase,
      multiplicador_total: multiplicadorTotal,
      subtotal_apos_fatores: subtotal,
      valor_margem: valorMargem,
      valor_impostos: totalImpostos,
      preco_final: precoFinal,
      breakdown: breakdown,
    })
  },
  $apis.requireAuth(),
)
