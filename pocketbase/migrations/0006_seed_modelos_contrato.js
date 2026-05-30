migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('modelos_contrato')

    const modelos = [
      {
        nome: 'Contrato Padrão de Prestação de Serviços',
        tipo: 'prestacao_servicos',
        conteudo_template: `<h2>CONTRATO DE PRESTAÇÃO DE SERVIÇOS</h2>
<p><strong>CONTRATANTE:</strong> {{CLIENTE_NOME}}, inscrito no CPF/CNPJ sob o nº {{CLIENTE_CNPJ}}, com endereço em {{CLIENTE_ENDERECO}}.</p>
<p><strong>CONTRATADA:</strong> Empresa Padrão, sediada em Endereço Padrão.</p>
<h3>1. DO OBJETO</h3>
<p>O presente contrato tem como objeto a prestação dos seguintes serviços:</p>
<p>{{SERVICOS_LISTA}}</p>
<p>No imóvel localizado em: {{IMOVEL_ENDERECO}} (Área: {{IMOVEL_AREA}}m², Matrícula: {{IMOVEL_MATRICULA}}).</p>
<h3>2. DO PREÇO E CONDIÇÕES DE PAGAMENTO</h3>
<p>O valor total dos serviços é de <strong>{{VALOR_TOTAL}}</strong>.</p>
<p>Condições de pagamento: {{CONDICOES_PAGAMENTO}}</p>
<h3>3. DO PRAZO</h3>
<p>Os serviços serão executados no prazo de {{PRAZO_EXECUCAO}} dias úteis, com início em {{DATA_INICIO}} e término previsto para {{DATA_FIM}}.</p>`,
        ativo: true,
      },
      {
        nome: 'Contrato de Empreitada (Obra)',
        tipo: 'obra',
        conteudo_template: `<h2>CONTRATO DE EMPREITADA E MÃO DE OBRA</h2>
<p><strong>CONTRATANTE:</strong> {{CLIENTE_NOME}} ({{CLIENTE_CNPJ}})</p>
<p>Obra a ser realizada em: {{IMOVEL_ENDERECO}}</p>
<h3>1. OBJETO DA EMPREITADA</h3>
<p>{{SERVICOS_LISTA}}</p>
<h3>2. VALOR E PAGAMENTO</h3>
<p>Valor total acordado: {{VALOR_TOTAL}}.</p>
<p>Condições: {{CONDICOES_PAGAMENTO}}</p>
<h3>3. PRAZO DE EXECUÇÃO</h3>
<p>O prazo para execução e entrega da obra será de {{PRAZO_EXECUCAO}} dias, compreendido entre {{DATA_INICIO}} e {{DATA_FIM}}.</p>`,
        ativo: true,
      },
      {
        nome: 'Contrato de Consultoria Técnica',
        tipo: 'consultoria',
        conteudo_template: `<h2>CONTRATO DE CONSULTORIA TÉCNICA</h2>
<p><strong>CONTRATANTE:</strong> {{CLIENTE_NOME}}, Email: {{CLIENTE_EMAIL}}, Telefone: {{CLIENTE_TELEFONE}}</p>
<h3>1. ESCOPO DA CONSULTORIA</h3>
<p>{{SERVICOS_LISTA}}</p>
<h3>2. HONORÁRIOS</h3>
<p>Pelos serviços de consultoria, o CONTRATANTE pagará o valor de {{VALOR_TOTAL}}.</p>
<p>Pagamento: {{CONDICOES_PAGAMENTO}}</p>
<h3>3. VIGÊNCIA</h3>
<p>Este contrato tem vigência de {{DATA_INICIO}} a {{DATA_FIM}}.</p>`,
        ativo: true,
      },
      {
        nome: 'Contrato Simplificado de Serviços',
        tipo: 'prestacao_servicos',
        conteudo_template: `<h2>TERMO DE PRESTAÇÃO DE SERVIÇOS</h2>
<p>Cliente: {{CLIENTE_NOME}} ({{CLIENTE_CNPJ}})</p>
<p>Serviços: {{SERVICOS_LISTA}}</p>
<p>Valor: {{VALOR_TOTAL}}</p>
<p>Início: {{DATA_INICIO}} | Fim: {{DATA_FIM}}</p>
<br/><br/>
<p>______________________________________<br/>Assinatura</p>`,
        ativo: true,
      },
    ]

    for (const m of modelos) {
      try {
        app.findFirstRecordByData('modelos_contrato', 'nome', m.nome)
      } catch (_) {
        const record = new Record(col)
        record.set('nome', m.nome)
        record.set('tipo', m.tipo)
        record.set('conteudo_template', m.conteudo_template)
        record.set('ativo', m.ativo)
        app.save(record)
      }
    }
  },
  (app) => {},
)
