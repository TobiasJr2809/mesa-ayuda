import { Navigate, Outlet } from 'react-router'
import type { Role } from '../types.ts'
import { homePath, useSession } from './session.ts'

// Esto solo ordena la navegación. Los datos los protegerán las reglas de Supabase.
export function RequireRole({ role }: { role: Role }) {
  const { session } = useSession()
  if (!session) return <Navigate to="/" replace />
  if (session.role !== role) return <Navigate to={homePath[session.role]} replace />
  return <Outlet />
}
