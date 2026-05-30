import pb from '@/lib/pocketbase/client'

// API Wrappers if needed, standard SDK is preferred for simple updates
export const revogarSessoes = () =>
  pb.send('/backend/v1/usuario/revogar-sessoes', { method: 'POST' })
