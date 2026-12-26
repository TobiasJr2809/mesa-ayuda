import { Outlet } from 'react-router'
import { useSession } from '../session/session.ts'
import { AccountRequestsProvider } from './AccountRequestsProvider.tsx'
import { GuestRequestsProvider } from './GuestRequestsProvider.tsx'

/** El invitado usa datos inventados; una cuenta usa los de Supabase. */
export function RequestsProvider() {
  const { session } = useSession()
  if (!session) return null

  return session.isGuest ? (
    <GuestRequestsProvider session={session}>
      <Outlet />
    </GuestRequestsProvider>
  ) : (
    <AccountRequestsProvider key={session.id}>
      <Outlet />
    </AccountRequestsProvider>
  )
}
