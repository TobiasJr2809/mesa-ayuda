import type { ReactNode } from 'react'
import { Logo } from './Logo.tsx'
import { StatusTrack } from './StatusTrack.tsx'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="login">
      <section className="login-hero">
        <Logo />
        <div>
          <h1>Cuéntanos qué falla y sigue el arreglo</h1>
          <p>Reporta problemas de computadores, cámaras o cuentas, y mira en qué va cada uno.</p>
        </div>
        <div className="login-example">
          <strong>Excel se cierra solo al guardar</strong>
          <StatusTrack status="en_proceso" />
        </div>
      </section>
      <main className="login-panel">{children}</main>
    </div>
  )
}
