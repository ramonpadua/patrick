migrate((app) => {
  const confCol = app.findCollectionByNameOrId('configuracao_sistema')

  const insertIfMissing = (chave, valor, tipo, desc) => {
    try {
      app.findFirstRecordByData('configuracao_sistema', 'chave', chave)
    } catch (_) {
      const record = new Record(confCol)
      record.set('chave', chave)
      record.set('valor', valor)
      record.set('tipo', tipo)
      record.set('descricao', desc)
      app.save(record)
    }
  }

  insertIfMissing('empresa_nome', 'Minha Empresa', 'string', 'Nome da Empresa')
  insertIfMissing('timezone', 'America/Sao_Paulo', 'string', 'Fuso Horário Padrão')
  insertIfMissing('moeda', 'BRL', 'string', 'Moeda Padrão')
  insertIfMissing('idioma', 'pt-BR', 'string', 'Idioma Padrão')
  insertIfMissing('role_permissions', '{}', 'json', 'Permissões dos Cargos')
})
