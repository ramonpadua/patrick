routerAdd(
  'GET',
  '/backend/v1/relatorios/financeiro',
  (e) => {
    const auth = e.auth
    if (!auth) return e.unauthorizedError('Not authenticated')

    try {
      const auditCol = $app.findCollectionByNameOrId('audit_logs')
      const audit = new Record(auditCol)
      audit.set('event_name', 'view_report_financeiro')
      audit.set('user_id', auth.id)
      $app.save(audit)
    } catch (err) {}

    const financeiro = $app.findRecordsByFilter('financeiro', '1=1', '-created', 5000, 0)

    let receitas = 0
    let despesas = 0
    let saldo = 0
    const atrasados = []

    financeiro.forEach((f) => {
      const tipo = f.getString('tipo')
      const valor = f.getFloat('valor')
      const status = f.getString('status')

      if (status === 'pago') {
        if (tipo === 'receita') receitas += valor
        if (tipo === 'despesa') despesas += valor
      }

      if (status === 'atrasado') {
        atrasados.push({
          id: f.id,
          descricao: f.getString('descricao'),
          valor,
          tipo,
          data_vencimento: f.getString('data_vencimento'),
        })
      }
    })

    saldo = receitas - despesas

    return e.json(200, {
      receitas,
      despesas,
      saldo,
      atrasados,
    })
  },
  $apis.requireAuth(),
)
