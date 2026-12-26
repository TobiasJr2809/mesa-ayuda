import { useState, type FormEvent } from 'react'
import { User, Wrench } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { authErrorMessage } from '../lib/authErrors.ts'
import { supabase } from '../lib/supabase.ts'
import { homePath, useSession } from '../session/session.ts'

export function LoginPage() {
  const { session, enterAsGuest } = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (session) return <Navigate to={homePath[session.role]} replace />

  // Si los datos son correctos, SessionProvider detecta la cuenta y cambia de pantalla.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSending(true)
    setError('')
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) setError(authErrorMessage(authError))
    setSending(false)
  }

  return (
    <AuthLayout>
      <title>Entrar | Mesa de ayuda</title>

      <form className="stack" onSubmit={handleSubmit}>
        <h2>Inicia sesión</h2>
        <label className="field">
          Correo
          <input
            type="email"
            autoComplete="email"
            placeholder="nombre@empresa.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="field">
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="button" disabled={sending}>
          {sending ? 'Entrando…' : 'Iniciar sesión'}
        </button>
        <p>
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </form>

      <section className="guest" aria-labelledby="guest-title">
        <h2 id="guest-title">Pruébala como invitado</h2>
        <p>Sin registrarte y con datos inventados.</p>
        <div className="guest-buttons">
          <button type="button" className="button button-secondary" onClick={() => enterAsGuest('usuario')}>
            <User aria-hidden="true" size={20} />
            Usuario
          </button>
          <button type="button" className="button button-secondary" onClick={() => enterAsGuest('tecnico')}>
            <Wrench aria-hidden="true" size={20} />
            Técnico
          </button>
        </div>
      </section>
    </AuthLayout>
  )
}
