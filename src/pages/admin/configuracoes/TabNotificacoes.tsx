import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'

export default function TabNotificacoes() {
  const eventos = ['Proposta Enviada', 'Contrato Assinado', 'OS Iniciada', 'Pagamento Atrasado']
  return (
    <Card>
      <CardHeader>
        <CardTitle>Preferências de Notificação</CardTitle>
        <CardDescription>Configure os canais padrão de envio para cada evento.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Evento</TableHead>
              <TableHead className="text-center">Sistema</TableHead>
              <TableHead className="text-center">Email</TableHead>
              <TableHead className="text-center">WhatsApp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {eventos.map((ev, i) => (
              <TableRow key={i}>
                <TableCell>{ev}</TableCell>
                <TableCell className="text-center">
                  <Checkbox defaultChecked />
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox defaultChecked />
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox defaultChecked={i % 2 === 0} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
