import { createContext, use } from 'react'
import type { Role } from '../types.ts'

export type Session = {
  id: string
  name: string
  role: Role
  isGuest: boolean
}

type SessionContextValue = {
  session: Session | null
  enterAsGuest: (role: Role) => void
  signOut: () => void
}

export const SessionContext = createContext<SessionContextValue | null>(null)

export function useSession() {
  const value = use(SessionContext)
  if (!value) throw new Error('useSession debe usarse dentro de SessionProvider')
  return value
}

/** Primera pantalla de cada rol. */
export const homePath: Record<Role, string> = {
  usuario: '/solicitudes',
  tecnico: '/bandeja',
}
