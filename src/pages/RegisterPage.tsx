import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { AuthLayout } from '../components/AuthLayout.tsx'
import { authErrorMessage } from '../lib/authErrors.ts'
import { supabase } from '../lib/supabase.ts'
import { homePath, useSession } from '../session/session.ts'

export function RegisterPage() {
  const { session } = useSession()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  if (session) return <Navigate to={homePath[session.role]} replace />

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Escribe tu nombre.')
      return
    }
    setSending(true)
    setError('')
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nombre: name.trim() }, emailRedirectTo: window.location.origin },
    })
    if (authError) setError(authErrorMessage(authError))
    // Sin sesión: Supabase está configurado para confirmar el correo antes de entrar.
    else if (!data.session) setEmailSent(true)
    setSending(false)
  }

  return (
    <AuthLayout>
      <title>Crear cuenta | Mesa de ayuda</title>

      {emailSent ? (
        <div className="stack" role="status">
          <h2>Revisa tu correo</h2>
          <p>Abre el enlace que enviamos a {email} para activar tu cuenta.</p>
        </div>
      ) : (
        <form className="stack" onSubmit={handleSubmit}>
          <h2>Crea tu cuenta</h2>
          <label className="field">
            Nombre
            <input
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              required
            />
          </label>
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
            Contraseña (mínimo 8 caracteres)
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="button" disabled={sending}>
            {sending ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>
      )}
      <p>
        ¿Ya tienes cuenta? <Link to="/">Inicia sesión</Link>
      </p>
    </AuthLayout>
  )
}
