onRecordDeleteRequest((e) => {
  const relCount = $app.countRecords(
    'contratos',
    `proposta_id = '${e.record.id}' && status != 'cancelado'`,
  )
  if (relCount > 0) {
    throw new BadRequestError(
      'Não é possível excluir uma proposta que já possui um contrato associado.',
    )
  }
  e.next()
}, 'propostas')
