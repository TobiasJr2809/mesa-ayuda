import { useEffect, useState, type ReactNode } from 'react'
import { LoadError, Loading } from '../components/LoadStatus.tsx'
import { supabase } from '../lib/supabase.ts'
import type { Role } from '../types.ts'
import { SessionContext, type Session } from './session.ts'

const GUEST_KEY = 'mesa-ayuda:invitado'

const guests: Record<Role, Session> = {
  usuario: { id: 'ana', name: 'Ana Torres', role: 'usuario', isGuest: true },
  tecnico: { id: 'diego', name: 'Diego Mora', role: 'tecnico', isGuest: true },
}

// Solo se guarda el rol, para que el invitado no salga al recargar la página.
function readStoredGuest(): Session | null {
  const role = sessionStorage.getItem(GUEST_KEY)
  return role === 'usuario' || role === 'tecnico' ? guests[role] : null
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [guest, setGuest] = useState(readStoredGuest)
  // undefined: todavía no se sabe si hay una cuenta abierta.
  const [userId, setUserId] = useState<string | null>()
  const [account, setAccount] = useState<Session | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, authSession) => {
      setUserId(authSession?.user.id ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // El nombre y el rol se leen de la base de datos, no del navegador.
  useEffect(() => {
    if (!userId) return
    let ignore = false
    supabase
      .from('perfiles')
      .select('id, nombre, rol')
      .eq('id', userId)
      .single()
      .then(({ data, error }) => {
        if (ignore) return
        setFailed(Boolean(error))
        if (data) {
          setAccount({ id: data.id, name: data.nombre, role: data.rol as Role, isGuest: false })
        }
      })
    return () => {
      ignore = true
    }
  }, [userId, attempt])

  function enterAsGuest(role: Role) {
    sessionStorage.setItem(GUEST_KEY, role)
    setGuest(guests[role])
  }

  function signOut() {
    sessionStorage.removeItem(GUEST_KEY)
    setGuest(null)
    setFailed(false)
    if (userId) void supabase.auth.signOut({ scope: 'local' })
  }

  const currentAccount = account && account.id === userId ? account : null
  const session = guest ?? currentAccount

  if (!session && userId !== null) {
    return failed ? (
      <LoadError onRetry={() => setAttempt(attempt + 1)} onSignOut={signOut} />
    ) : (
      <Loading />
    )
  }

  return <SessionContext value={{ session, enterAsGuest, signOut }}>{children}</SessionContext>
}
