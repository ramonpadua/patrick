import pb from '@/lib/pocketbase/client'

export const getDashboardConfig = () => pb.send('/backend/v1/dashboard', { method: 'GET' })

export const saveDashboardLayout = (data: any) =>
  pb.send('/backend/v1/dashboard/salvar-layout', {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  })

export const getWidgetData = (type: string, filters: Record<string, string>) => {
  const qs = new URLSearchParams(filters).toString()
  return pb.send(`/backend/v1/dashboard/widgets/${type}?${qs}`, { method: 'GET' })
}
