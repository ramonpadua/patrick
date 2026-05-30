migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('condicoes_gerais')

    let topoId = ''
    try {
      const topo = app.findFirstRecordByData('categoria_servico', 'nome', 'Topografia')
      topoId = topo.id
    } catch (_) {}

    let domId = ''
    try {
      const dom = app.findFirstRecordByData('categoria_servico', 'nome', 'Regularização')
      domId = dom.id
    } catch (_) {}

    const conds = [
      {
        titulo: 'Acessos e Permissões',
        conteudo:
          '<p>O CONTRATANTE deverá garantir o livre acesso da equipe técnica da CONTRATADA à área de interesse, bem como providenciar eventuais autorizações de entrada junto a proprietários, portarias ou vizinhos.</p>',
        ativo: true,
      },
      {
        titulo: 'Fornecimento de Documentos',
        conteudo:
          '<p>O CONTRATANTE deverá fornecer toda a documentação pertinente (matrículas, plantas, mapas antigos, memoriais) que auxilie no embasamento técnico dos serviços, no prazo máximo de 5 dias úteis após a assinatura desta proposta.</p>',
        ativo: true,
      },
      {
        titulo: 'Georreferenciamento e Anuências',
        conteudo:
          '<p>O trabalho de georreferenciamento pressupõe a concordância amigável dos confrontantes para a coleta de assinaturas e anuências. Caso haja litígio, a CONTRATADA isenta-se da responsabilidade pelo atraso decorrente das disputas de limites.</p>',
        ativo: true,
        cat: topoId,
      },
      {
        titulo: 'Investigação Dominial',
        conteudo:
          '<p>Os serviços de regularização e investigação dominial dependem da agilidade e dos trâmites internos dos cartórios e órgãos públicos. Os prazos estimados na proposta são apenas para o protocolo e elaboração das peças técnicas, não englobando o tempo de resposta institucional.</p>',
        ativo: true,
        cat: domId,
      },
    ]

    for (const c of conds) {
      try {
        app.findFirstRecordByData('condicoes_gerais', 'titulo', c.titulo)
      } catch (_) {
        const rec = new Record(col)
        rec.set('titulo', c.titulo)
        rec.set('conteudo', c.conteudo)
        rec.set('ativo', c.ativo)
        if (c.cat) rec.set('categorias_vinculadas', [c.cat])
        app.save(rec)
      }
    }
  },
  (app) => {},
)
