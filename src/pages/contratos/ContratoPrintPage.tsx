import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import pb from '@/lib/pocketbase/client'

export default function ContratoPrintPage() {
  const { id } = useParams()
  const [contrato, setContrato] = useState<any>(null)

  useEffect(() => {
    if (id) {
      pb.collection('contratos')
        .getOne(id, { expand: 'cliente_id' })
        .then((res) => {
          setContrato(res)
          setTimeout(() => {
            window.print()
          }, 500)
        })
    }
  }, [id])

  if (!contrato) return <div className="p-8">Gerando documento...</div>

  return (
    <div className="bg-white text-black min-h-screen p-8 print:p-0">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="border-b-2 border-black pb-4 text-center">
          <h1 className="text-2xl font-bold uppercase">{contrato.numero_controle}</h1>
          <p className="text-sm text-gray-600">
            Documento gerado em {new Date().toLocaleDateString('pt-BR')}
          </p>
        </div>

        <div
          className="prose max-w-none text-black prose-p:my-2 prose-h2:text-lg prose-h3:text-base prose-headings:font-bold prose-headings:uppercase"
          dangerouslySetInnerHTML={{ __html: contrato.conteudo_contrato }}
        />

        <div className="mt-20 pt-10 border-t flex justify-between gap-8 text-center">
          <div className="flex-1">
            <div className="border-b border-black mb-2 mx-8 h-12"></div>
            <p className="font-bold">CONTRATANTE</p>
            <p className="text-sm">{contrato.expand?.cliente_id?.nome}</p>
            <p className="text-xs text-gray-600">{contrato.expand?.cliente_id?.cpf_cnpj}</p>
          </div>
          <div className="flex-1">
            <div className="border-b border-black mb-2 mx-8 h-12"></div>
            <p className="font-bold">CONTRATADA</p>
            <p className="text-sm">Empresa Padrão LTDA</p>
            <p className="text-xs text-gray-600">CNPJ: 00.000.000/0001-00</p>
          </div>
        </div>

        {contrato.data_assinatura && (
          <div className="text-center text-sm text-gray-500 mt-8">
            Documento assinado digitalmente ou fisicamente em{' '}
            {new Date(contrato.data_assinatura).toLocaleDateString('pt-BR')}.
          </div>
        )}
      </div>
    </div>
  )
}
