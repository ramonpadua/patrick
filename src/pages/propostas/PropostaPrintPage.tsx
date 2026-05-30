import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import pb from '@/lib/pocketbase/client'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function PropostaPrintPage() {
  const { id } = useParams()
  const [proposta, setProposta] = useState<any>(null)

  useEffect(() => {
    if (id) {
      pb.collection('propostas')
        .getOne(id, {
          expand: 'cliente_id,subcadastro_id,servicos_ids,created_by',
        })
        .then(setProposta)
    }
  }, [id])

  if (!proposta) return <div className="p-8 text-center">Carregando documento...</div>

  const handlePrint = () => {
    window.print()
  }

  const { expand } = proposta

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8 flex justify-center font-sans">
      <div className="absolute top-4 right-4 print:hidden">
        <Button onClick={handlePrint}>
          <Printer className="w-4 h-4 mr-2" /> Imprimir Documento
        </Button>
      </div>

      <div className="bg-white p-8 sm:p-12 shadow-lg max-w-4xl w-full border text-slate-800 print:shadow-none print:border-none print:p-0">
        <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 uppercase tracking-wider">
              Proposta Comercial
            </h1>
            <p className="text-lg font-bold text-slate-500 mt-2">Nº {proposta.numero_controle}</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-bold text-lg">Minha Empresa</p>
            <p>Rua Exemplo, 123 - Centro</p>
            <p>São Paulo, SP - 01000-000</p>
            <p>contato@empresa.com.br</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="bg-slate-50 p-4 rounded-lg border">
            <h3 className="font-bold text-sm text-slate-500 uppercase mb-2">Para o Cliente</h3>
            <p className="font-bold text-lg">{expand?.cliente_id?.nome}</p>
            <p>CPF/CNPJ: {expand?.cliente_id?.cpf_cnpj}</p>
            <p>Email: {expand?.cliente_id?.email || 'Não informado'}</p>
            <p>Telefone: {expand?.cliente_id?.telefone || 'Não informado'}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border">
            <h3 className="font-bold text-sm text-slate-500 uppercase mb-2">
              Referência (Obra/Imóvel)
            </h3>
            <p className="font-bold">{expand?.subcadastro_id?.descricao}</p>
            <p>
              {expand?.subcadastro_id?.endereco
                ? `${expand?.subcadastro_id.endereco}, ${expand?.subcadastro_id.cidade || ''}`
                : 'Endereço não informado'}
            </p>
            <p>
              Área:{' '}
              {expand?.subcadastro_id?.area_m2 ? `${expand?.subcadastro_id.area_m2} m²` : 'N/A'}
            </p>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="font-bold text-lg border-b pb-2 mb-4">Serviços Propostos</h3>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="py-3 px-4 font-bold border-b">Descrição do Serviço</th>
                <th className="py-3 px-4 font-bold border-b text-right w-40">Valor (R$)</th>
              </tr>
            </thead>
            <tbody>
              {expand?.servicos_ids?.map((s: any) => (
                <tr key={s.id} className="border-b last:border-0">
                  <td className="py-4 px-4">
                    <p className="font-bold text-slate-900">{s.nome}</p>
                    <p className="text-sm text-slate-600 mt-1">{s.descricao}</p>
                  </td>
                  <td className="py-4 px-4 text-right font-medium">
                    {s.valor_base.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-800">
                <td className="py-4 px-4 font-black text-right uppercase">Valor Total Estimado:</td>
                <td className="py-4 px-4 text-right font-black text-xl text-primary">
                  {proposta.valor_total.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-bold text-lg border-b pb-2 mb-4">Condições de Pagamento</h3>
            <p className="whitespace-pre-wrap text-slate-700">{proposta.condicoes_pagamento}</p>
          </div>
          <div>
            <h3 className="font-bold text-lg border-b pb-2 mb-4">Prazos e Validade</h3>
            <ul className="space-y-2 text-slate-700">
              <li>
                <span className="font-bold">Prazo de Execução:</span> {proposta.prazo_execucao_dias}{' '}
                dias úteis
              </li>
              <li>
                <span className="font-bold">Validade desta proposta:</span> {proposta.validade_dias}{' '}
                dias
              </li>
              <li>
                <span className="font-bold">Data de Emissão:</span>{' '}
                {new Date(proposta.data_criacao || proposta.created).toLocaleDateString('pt-BR')}
              </li>
            </ul>
          </div>
        </div>

        {proposta.condicoes_gerais_customizadas && (
          <div className="mb-12">
            <h3 className="font-bold text-lg border-b pb-2 mb-4">Considerações Gerais</h3>
            <div
              className="prose prose-sm prose-slate max-w-none text-slate-700"
              dangerouslySetInnerHTML={{ __html: proposta.condicoes_gerais_customizadas }}
            />
          </div>
        )}

        {proposta.observacoes_cliente && (
          <div className="mb-12">
            <h3 className="font-bold text-lg border-b pb-2 mb-4">Observações</h3>
            <div className="prose prose-sm prose-slate max-w-none text-slate-700 whitespace-pre-wrap">
              {proposta.observacoes_cliente}
            </div>
          </div>
        )}

        <div className="mt-20 pt-8 flex justify-center gap-16 text-center text-sm">
          <div className="w-64 border-t border-slate-400 pt-2">
            <p className="font-bold">Minha Empresa</p>
            <p>Contratada</p>
          </div>
          <div className="w-64 border-t border-slate-400 pt-2">
            <p className="font-bold">{expand?.cliente_id?.nome}</p>
            <p>Contratante</p>
          </div>
        </div>
      </div>
    </div>
  )
}
