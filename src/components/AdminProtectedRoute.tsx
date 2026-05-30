import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'

export function AdminProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) return null

  if (!user || (user.cargo !== 'administrador' && user.cargo !== 'gerente_projeto')) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
