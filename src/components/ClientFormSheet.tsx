import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { maskCPF, maskCNPJ, maskCEP, maskPhone, maskRG, unmask } from '@/utils/masks'
import { fetchCEP } from '@/utils/viacep'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import pb from '@/lib/pocketbase/client'

const schema = z.object({
  tipo: z.enum(['PF', 'PJ']),
  nome: z.string().min(3, 'Obrigatório'),
  cpf_cnpj: z.string().min(14, 'Inválido'),
  email: z.string().email().or(z.literal('')).optional(),
  telefone: z.string().optional(),
  cep: z.string().optional(),
  endereco: z.string().optional(),
  numero: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
  tipo_pessoa_juridica: z.string().optional(),
  representante_nome: z.string().optional(),
  representante_cargo: z.string().optional(),
  representante_rg: z.string().optional(),
  representante_cpf: z.string().optional(),
  representante_email: z.string().email().or(z.literal('')).optional(),
  representante_telefone: z.string().optional(),
  representante_cep: z.string().optional(),
  representante_endereco: z.string().optional(),
  representante_numero: z.string().optional(),
  representante_complemento: z.string().optional(),
  representante_bairro: z.string().optional(),
  representante_cidade: z.string().optional(),
  representante_estado: z.string().optional(),
  contato_nome: z.string().optional(),
  contato_cargo: z.string().optional(),
  contato_telefone: z.string().optional(),
  contato_email: z.string().email().or(z.literal('')).optional(),
})

type FormValues = z.infer<typeof schema>
interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  initialData?: any
  onSubmit: (d: any) => Promise<void>
}

const Field = ({ control, name, label, maskFn, type = 'text' }: any) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input
            type={type}
            {...field}
            value={field.value || ''}
            onChange={(e) => field.onChange(maskFn ? maskFn(e.target.value) : e.target.value)}
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
)

export function ClientFormSheet({ open, onOpenChange, initialData, onSubmit }: Props) {
  const [repId, setRepId] = useState('')
  const [contatoId, setContatoId] = useState('')
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { tipo: 'PF' } })
  const {
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = form
  const tipo = watch('tipo')
  const cep = watch('cep')
  const repCep = watch('representante_cep')

  useEffect(() => {
    if (!open) return
    if (initialData?.id) {
      pb.send(`/backend/v1/cliente/${initialData.id}/dados-completos`, { method: 'GET' }).then(
        (res) => {
          const { cliente: c, representante_legal: r, pessoa_contato: p } = res
          if (r) setRepId(r.id)
          if (p) setContatoId(p.id)
          form.reset({
            tipo: c.tipo,
            nome: c.nome,
            cpf_cnpj: c.tipo === 'PF' ? maskCPF(c.cpf_cnpj || '') : maskCNPJ(c.cpf_cnpj || ''),
            email: c.email || '',
            telefone: maskPhone(c.telefone || ''),
            cep: c.cep ? maskCEP(c.cep) : '',
            endereco: c.endereco || '',
            numero: c.numero || '',
            complemento: c.complemento || '',
            bairro: c.bairro || '',
            cidade: c.cidade || '',
            estado: c.estado || '',
            tipo_pessoa_juridica: c.tipo_pessoa_juridica || '',
            representante_nome: r?.nome || c.representante_nome || '',
            representante_cargo: r?.cargo || '',
            representante_rg: r?.rg ? maskRG(r.rg) : '',
            representante_cpf: r?.cpf
              ? maskCPF(r.cpf)
              : c.representante_cpf
                ? maskCPF(c.representante_cpf)
                : '',
            representante_email: r?.email || c.representante_email || '',
            representante_telefone: r?.telefone
              ? maskPhone(r.telefone)
              : c.representante_telefone
                ? maskPhone(c.representante_telefone)
                : '',
            representante_cep: r?.cep ? maskCEP(r.cep) : '',
            representante_endereco: r?.endereco || '',
            representante_numero: r?.numero || c.representante_numero || '',
            representante_complemento: r?.complemento || '',
            representante_bairro: r?.bairro || '',
            representante_cidade: r?.cidade || '',
            representante_estado: r?.estado || '',
            contato_nome: p?.nome || '',
            contato_cargo: p?.cargo || '',
            contato_telefone: p?.telefone ? maskPhone(p.telefone) : '',
            contato_email: p?.email || '',
          })
        },
      )
    } else {
      form.reset({ tipo: 'PF' })
      setRepId('')
      setContatoId('')
    }
  }, [initialData, open, form])

  useEffect(() => {
    if (cep && unmask(cep).length === 8)
      fetchCEP(cep).then((d) => {
        if (d) {
          setValue('endereco', d.logradouro)
          setValue('bairro', d.bairro)
          setValue('cidade', d.localidade)
          setValue('estado', d.uf)
        }
      })
  }, [cep, setValue])

  useEffect(() => {
    if (repCep && unmask(repCep).length === 8)
      fetchCEP(repCep).then((d) => {
        if (d) {
          setValue('representante_endereco', d.logradouro)
          setValue('representante_bairro', d.bairro)
          setValue('representante_cidade', d.localidade)
          setValue('representante_estado', d.uf)
        }
      })
  }, [repCep, setValue])

  const handle = async (d: FormValues) => {
    try {
      const payload: any = {
        ...d,
        cpf_cnpj: unmask(d.cpf_cnpj),
        telefone: unmask(d.telefone || ''),
        cep: unmask(d.cep || ''),
      }
      if (d.tipo === 'PJ') {
        payload.representante = {
          id: repId || undefined,
          nome: d.representante_nome,
          cargo: d.representante_cargo,
          rg: d.representante_rg ? unmask(d.representante_rg) : '',
          cpf: d.representante_cpf ? unmask(d.representante_cpf) : '',
          email: d.representante_email,
          telefone: d.representante_telefone ? unmask(d.representante_telefone) : '',
          cep: d.representante_cep ? unmask(d.representante_cep) : '',
          endereco: d.representante_endereco,
          numero: d.representante_numero,
          complemento: d.representante_complemento,
          bairro: d.representante_bairro,
          cidade: d.representante_cidade,
          estado: d.representante_estado,
        }
      }
      if (d.contato_nome) {
        payload.contato = {
          id: contatoId || undefined,
          nome: d.contato_nome,
          cargo: d.contato_cargo,
          email: d.contato_email,
          telefone: d.contato_telefone ? unmask(d.contato_telefone) : '',
        }
      }
      await onSubmit(payload)
      onOpenChange(false)
      toast.success('Cliente salvo!')
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Erro ao salvar cliente')
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader className="mb-4">
          <SheetTitle>{initialData ? 'Editar Cliente' : 'Novo Cliente'}</SheetTitle>
          <SheetDescription>Preencha os dados do cliente.</SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit(handle)} className="space-y-4">
            {initialData?.codigo_cliente && (
              <div className="mb-4">
                <FormLabel className="text-xs text-muted-foreground uppercase tracking-wider">
                  Código do Cliente
                </FormLabel>
                <Input
                  disabled
                  value={String(initialData.codigo_cliente).padStart(4, '0')}
                  className="bg-slate-50 font-mono mt-1 w-32 text-muted-foreground"
                />
              </div>
            )}
            <FormField
              control={form.control}
              name="tipo"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Tipo</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex gap-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="PF" />
                        </FormControl>
                        <FormLabel>Pessoa Física</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="PJ" />
                        </FormControl>
                        <FormLabel>Pessoa Jurídica</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="grid gap-3">
              <Field
                control={form.control}
                name="nome"
                label={tipo === 'PF' ? 'Nome Completo' : 'Razão Social'}
              />
              <div className="grid grid-cols-2 gap-3">
                <Field
                  control={form.control}
                  name="cpf_cnpj"
                  label={tipo === 'PF' ? 'CPF' : 'CNPJ'}
                  maskFn={tipo === 'PF' ? maskCPF : maskCNPJ}
                />
                {tipo === 'PJ' && (
                  <FormField
                    control={form.control}
                    name="tipo_pessoa_juridica"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo PJ</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="mei">MEI</SelectItem>
                            <SelectItem value="pj">PJ</SelectItem>
                            <SelectItem value="eireli">EIRELI</SelectItem>
                            <SelectItem value="cooperativa">Cooperativa</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field control={form.control} name="email" label="Email" type="email" />
                <Field control={form.control} name="telefone" label="Telefone" maskFn={maskPhone} />
              </div>
              <h3 className="font-medium pt-2 border-t text-sm">Endereço</h3>
              <div className="grid grid-cols-4 gap-3">
                <Field control={form.control} name="cep" label="CEP" maskFn={maskCEP} />
                <div className="col-span-2">
                  <Field control={form.control} name="endereco" label="Endereço" />
                </div>
                <Field control={form.control} name="numero" label="Número" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Field control={form.control} name="bairro" label="Bairro" />
                <Field control={form.control} name="cidade" label="Cidade" />
                <Field control={form.control} name="estado" label="UF" />
              </div>
              {tipo === 'PJ' && (
                <>
                  <h3 className="font-medium pt-2 border-t text-sm">Representante Legal</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Field control={form.control} name="representante_nome" label="Nome" />
                    <Field control={form.control} name="representante_cargo" label="Cargo" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field
                      control={form.control}
                      name="representante_rg"
                      label="RG"
                      maskFn={maskRG}
                    />
                    <Field
                      control={form.control}
                      name="representante_cpf"
                      label="CPF"
                      maskFn={maskCPF}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field
                      control={form.control}
                      name="representante_email"
                      label="Email"
                      type="email"
                    />
                    <Field
                      control={form.control}
                      name="representante_telefone"
                      label="Telefone"
                      maskFn={maskPhone}
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    <Field
                      control={form.control}
                      name="representante_cep"
                      label="CEP"
                      maskFn={maskCEP}
                    />
                    <div className="col-span-2">
                      <Field
                        control={form.control}
                        name="representante_endereco"
                        label="Endereço"
                      />
                    </div>
                    <Field control={form.control} name="representante_numero" label="Número" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Field control={form.control} name="representante_bairro" label="Bairro" />
                    <Field control={form.control} name="representante_cidade" label="Cidade" />
                    <Field control={form.control} name="representante_estado" label="UF" />
                  </div>
                </>
              )}
              <h3 className="font-medium pt-2 border-t text-sm">Pessoa de Contato (Opcional)</h3>
              <div className="grid grid-cols-2 gap-3">
                <Field control={form.control} name="contato_nome" label="Nome" />
                <Field control={form.control} name="contato_cargo" label="Cargo" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field
                  control={form.control}
                  name="contato_telefone"
                  label="Telefone"
                  maskFn={maskPhone}
                />
                <Field control={form.control} name="contato_email" label="Email" type="email" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
