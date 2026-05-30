import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { maskCEP, unmask } from '@/utils/masks'
import { fetchCEP } from '@/utils/viacep'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

const schema = z
  .object({
    tipo: z.enum(['imóvel_urbano', 'imóvel_rural', 'obra', 'empreendimento']),
    descricao: z.string().min(3, 'Nome/Descrição é obrigatório'),
    cep: z.string().min(9, 'CEP é obrigatório'),
    endereco: z.string().min(3, 'Endereço é obrigatório'),
    numero: z.string().optional(),
    complemento: z.string().optional(),
    bairro: z.string().min(1, 'Bairro é obrigatório'),
    cidade: z.string().min(1, 'Cidade é obrigatória'),
    estado: z.string().min(2, 'Estado é obrigatório'),
    distrito: z.string().optional(),
    localidade: z.string().optional(),
    area_m2: z.coerce.number().optional(),
    matricula_ou_transcricao: z.string().optional(),
    iptu_incra: z.string().optional(),
    cns: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.tipo === 'imóvel_rural' && !data.matricula_ou_transcricao) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Obrigatório para Imóvel Rural',
        path: ['matricula_ou_transcricao'],
      })
    }
    if (data.tipo === 'imóvel_rural' && !data.iptu_incra) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Obrigatório para Imóvel Rural',
        path: ['iptu_incra'],
      })
    }
  })

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: any
  onSubmit: (data: FormValues) => Promise<void>
}

const InputField = ({ form, name, label, maskFn, type = 'text', className, ...props }: any) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem className={className}>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input
            type={type}
            {...field}
            value={field.value ?? ''}
            onChange={(e) => field.onChange(maskFn ? maskFn(e.target.value) : e.target.value)}
            {...props}
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
)

export function SubcadastroFormSheet({ open, onOpenChange, initialData, onSubmit }: Props) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      tipo: 'imóvel_urbano',
      descricao: '',
      cep: '',
      endereco: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      estado: '',
      distrito: '',
      localidade: '',
      area_m2: 0,
      matricula_ou_transcricao: '',
      iptu_incra: '',
      cns: '',
    },
  })

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = form
  const tipo = watch('tipo')
  const cep = watch('cep')

  useEffect(() => {
    if (initialData) {
      form.reset({
        ...initialData,
        cep: initialData.cep ? maskCEP(initialData.cep) : '',
        numero: initialData.numero || '',
        complemento: initialData.complemento || '',
        distrito: initialData.distrito || '',
        localidade: initialData.localidade || '',
      })
    } else {
      form.reset({
        tipo: 'imóvel_urbano',
        descricao: '',
        cep: '',
        endereco: '',
        numero: '',
        complemento: '',
        bairro: '',
        cidade: '',
        estado: '',
        distrito: '',
        localidade: '',
        area_m2: 0,
        matricula_ou_transcricao: '',
        iptu_incra: '',
        cns: '',
      })
    }
  }, [initialData, open, form])

  useEffect(() => {
    if (cep && unmask(cep).length === 8) {
      fetchCEP(cep).then((data) => {
        if (data) {
          setValue('endereco', data.logradouro)
          setValue('bairro', data.bairro)
          setValue('cidade', data.localidade)
          setValue('estado', data.uf)
        } else {
          toast.error('CEP não encontrado. Verifique e tente novamente.')
        }
      })
    }
  }, [cep, setValue])

  const handleFormSubmit = async (data: FormValues) => {
    try {
      await onSubmit(data)
      onOpenChange(false)
      toast.success('Subcadastro salvo com sucesso!')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erro ao salvar subcadastro')
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle>{initialData ? 'Editar Subcadastro' : 'Novo Subcadastro'}</SheetTitle>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 pb-12">
            <FormField
              control={form.control}
              name="tipo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="imóvel_urbano">Imóvel Urbano</SelectItem>
                      <SelectItem value="imóvel_rural">Imóvel Rural</SelectItem>
                      <SelectItem value="obra">Obra</SelectItem>
                      <SelectItem value="empreendimento">Empreendimento</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <InputField
              form={form}
              name="descricao"
              label="Nome/Descrição"
              placeholder="Ex: Casa da Praia"
            />

            <div className="grid grid-cols-2 gap-4">
              <InputField form={form} name="cep" label="CEP" maskFn={maskCEP} maxLength={9} />
              <InputField form={form} name="area_m2" label="Área (m²)" type="number" />
            </div>

            <div className="grid grid-cols-4 gap-4">
              <InputField form={form} name="endereco" label="Endereço" className="col-span-3" />
              <InputField form={form} name="numero" label="Número" className="col-span-1" />
            </div>

            <InputField form={form} name="complemento" label="Complemento" />

            <div className="grid grid-cols-2 gap-4">
              <InputField form={form} name="bairro" label="Bairro" />
              <InputField form={form} name="distrito" label="Distrito" />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <InputField form={form} name="cidade" label="Cidade" className="col-span-1" />
              <InputField
                form={form}
                name="estado"
                label="Estado (UF)"
                className="col-span-1"
                maxLength={2}
              />
              <InputField form={form} name="localidade" label="Localidade" className="col-span-1" />
            </div>

            {tipo === 'imóvel_rural' && (
              <div className="grid grid-cols-2 gap-4 animate-fade-in">
                <InputField
                  form={form}
                  name="matricula_ou_transcricao"
                  label="Matrícula/Transcrição"
                />
                <InputField form={form} name="iptu_incra" label="INCRA" />
              </div>
            )}

            <div className="pt-4 flex justify-end gap-2">
              <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
