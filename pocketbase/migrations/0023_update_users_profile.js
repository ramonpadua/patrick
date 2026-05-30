migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('users')

    if (!col.fields.getByName('data_nascimento')) {
      col.fields.add(new DateField({ name: 'data_nascimento' }))
    }
    if (!col.fields.getByName('foto_perfil')) {
      col.fields.add(
        new FileField({
          name: 'foto_perfil',
          maxSelect: 1,
          maxSize: 5242880,
          mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
        }),
      )
    }
    if (!col.fields.getByName('bio')) {
      col.fields.add(new TextField({ name: 'bio' }))
    }
    if (!col.fields.getByName('tema')) {
      col.fields.add(
        new SelectField({ name: 'tema', maxSelect: 1, values: ['light', 'dark', 'system'] }),
      )
    }
    if (!col.fields.getByName('idioma')) {
      col.fields.add(
        new SelectField({ name: 'idioma', maxSelect: 1, values: ['pt-BR', 'en-US', 'es-ES'] }),
      )
    }
    if (!col.fields.getByName('notificacoes_email')) {
      col.fields.add(new BoolField({ name: 'notificacoes_email' }))
    }
    if (!col.fields.getByName('notificacoes_whatsapp')) {
      col.fields.add(new BoolField({ name: 'notificacoes_whatsapp' }))
    }
    if (!col.fields.getByName('notificacoes_sistema')) {
      col.fields.add(new BoolField({ name: 'notificacoes_sistema' }))
    }
    if (!col.fields.getByName('mostrar_email')) {
      col.fields.add(new BoolField({ name: 'mostrar_email' }))
    }
    if (!col.fields.getByName('mostrar_telefone')) {
      col.fields.add(new BoolField({ name: 'mostrar_telefone' }))
    }

    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('users')

    col.fields.removeByName('data_nascimento')
    col.fields.removeByName('foto_perfil')
    col.fields.removeByName('bio')
    col.fields.removeByName('tema')
    col.fields.removeByName('idioma')
    col.fields.removeByName('notificacoes_email')
    col.fields.removeByName('notificacoes_whatsapp')
    col.fields.removeByName('notificacoes_sistema')
    col.fields.removeByName('mostrar_email')
    col.fields.removeByName('mostrar_telefone')

    app.save(col)
  },
)
