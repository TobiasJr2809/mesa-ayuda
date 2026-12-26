import { useRef } from 'react'
import { ChartColumn, Inbox, List, LogOut, Menu, Monitor, Plus, X, type LucideIcon } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { useSession } from '../session/session.ts'
import type { Role } from '../types.ts'
import { Logo } from './Logo.tsx'

const menu: Record<Role, { to: string; label: string; icon: LucideIcon }[]> = {
  usuario: [
    { to: '/solicitudes', label: 'Mis solicitudes', icon: List },
    { to: '/nueva', label: 'Nueva solicitud', icon: Plus },
  ],
  tecnico: [
    { to: '/bandeja', label: 'Bandeja', icon: Inbox },
    { to: '/tablero', label: 'Tablero', icon: ChartColumn },
    { to: '/equipos', label: 'Equipos', icon: Monitor },
  ],
}

function MenuContent({ onNavigate }: { onNavigate?: () => void }) {
  const { session, signOut } = useSession()
  if (!session) return null

  return (
    <>
      <nav className="menu" aria-label="Menú">
        {menu[session.role].map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onNavigate}>
            <Icon aria-hidden="true" size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="account">
        <div>
          <strong>{session.name}</strong>
          <span>{session.role === 'tecnico' ? 'Técnico' : 'Usuario'}
            {session.isGuest && ' invitado'}</span>
        </div>
        <button type="button" className="icon-button" aria-label="Salir" onClick={signOut}>
          <LogOut aria-hidden="true" size={20} />
        </button>
      </div>
    </>
  )
}

export function AppLayout() {
  // <dialog> ya trae la tecla Escape y mantiene el foco dentro del menú.
  const drawer = useRef<HTMLDialogElement>(null)
  const closeDrawer = () => drawer.current?.close()

  return (
    <div className="shell">
      <aside className="sidebar">
        <Logo />
        <MenuContent />
      </aside>

      <header className="topbar">
        <button type="button" className="icon-button" aria-label="Abrir menú" onClick={() => drawer.current?.showModal()}>
          <Menu aria-hidden="true" size={24} />
        </button>
        <Logo />
      </header>

      <dialog
        ref={drawer}
        className="drawer"
        aria-label="Menú"
        onClick={(event) => event.target === event.currentTarget && closeDrawer()}
      >
        <div className="drawer-content">
          <div className="drawer-head">
            <Logo />
            <button type="button" className="icon-button" aria-label="Cerrar menú" onClick={closeDrawer}>
              <X aria-hidden="true" size={24} />
            </button>
          </div>
          <MenuContent onNavigate={closeDrawer} />
        </div>
      </dialog>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
