import { createContext, useContext, useState } from 'react'

export const PropostaContext = createContext<any>(null)

export function PropostaProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState({
    cliente_id: '',
    subcadastro_id: '',
    condicoes_pagamento: '',
    condicoes_gerais_customizadas: '',
    validade_dias: 30,
    prazo_execucao_dias: 15,
    observacoes_internas: '',
    observacoes_cliente: '',
    servicos: [],
    despesas: [],
    fatores: [],
    margem_lucro_id: '',
    impostos: [],
    valor_total_calculado: 0,
    valor_total_ajustado: 0,
    valor_total: 0,
    justificativa_ajuste: '',
    status: 'rascunho',
  })

  const [options, setOptions] = useState({
    clientes: [],
    subcadastros: [],
    servicosList: [],
    despesasList: [],
    fatoresList: [],
    niveisList: [],
    margensList: [],
    impostosList: [],
    unidadesMedida: [],
    condicoesGerais: [],
  })

  const [visitedTabs, setVisitedTabs] = useState<Set<string>>(new Set(['servicos']))

  return (
    <PropostaContext.Provider
      value={{ data, setData, options, setOptions, visitedTabs, setVisitedTabs }}
    >
      {children}
    </PropostaContext.Provider>
  )
}

export const useProposta = () => useContext(PropostaContext)
