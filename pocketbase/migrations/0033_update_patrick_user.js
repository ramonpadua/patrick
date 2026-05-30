migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')

    let record
    try {
      record = app.findAuthRecordByEmail('users', 'patrick.cravo@hotmail.com')
    } catch (_) {
      record = new Record(users)
      record.setEmail('patrick.cravo@hotmail.com')
      record.set('name', 'Patrick Cravo')
    }

    record.setPassword('12345678')
    record.set('ativo', true)
    record.set('cargo', 'administrador')
    record.setVerified(true)

    app.save(record)
  },
  (app) => {
    // Revert not applicable for password and status updates
  },
)
