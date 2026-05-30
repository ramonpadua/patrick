import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'

export const PortalProtectedRoute = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Carregando...</div>
  }

  if (!user || user.collectionName !== 'cliente_portal_access') {
    return <Navigate to="/portal/login" replace />
  }

  return <Outlet />
}
