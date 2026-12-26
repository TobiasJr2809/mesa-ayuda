import { useState, type FormEvent } from 'react'
import { formatDate } from '../requests/format.ts'
import { saveErrorMessage, useRequests } from '../requests/requests.ts'
import { useSession } from '../session/session.ts'
import type { Comment, SupportRequest } from '../types.ts'

export function Conversation({ request }: { request: SupportRequest }) {
  const { session } = useSession()
  const { addComment } = useRequests()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  // La descripción de la falla se muestra como el primer mensaje.
  const messages: Comment[] = [
    {
      id: 'descripcion',
      authorId: request.requesterId,
      author: request.requester,
      role: 'usuario',
      text: request.description,
      createdAt: request.createdAt,
    },
    ...request.comments,
  ]

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    setSending(true)
    setError('')
    try {
      await addComment(request.id, text.trim())
      setText('')
    } catch {
      setError(saveErrorMessage)
    }
    setSending(false)
  }

  return (
    <section className="conversation" aria-label="Respuestas">
      <ul className="messages">
        {messages.map((message) => (
          <li key={message.id} className={message.authorId === session?.id ? 'message is-mine' : 'message'}>
            <div>
              <strong>{message.author}</strong>{' '}
              <span>
                {message.role === 'tecnico' ? 'Técnico' : 'Usuario'}. {formatDate(message.createdAt)}
              </span>
            </div>
            <p>{message.text}</p>
          </li>
        ))}
      </ul>

      {request.status === 'resuelta' ? (
        <p className="notice">
          {session?.role === 'tecnico'
            ? 'Esta solicitud ya está resuelta. Para responder, vuelve a abrirla.'
            : 'Esta solicitud ya está resuelta. Si la falla vuelve, crea una nueva.'}
        </p>
      ) : (
        <form className="reply" onSubmit={handleSubmit}>
          <label className="field">
            Tu respuesta
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={3}
              maxLength={1000}
              required
            />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="button" disabled={sending}>
            {sending ? 'Enviando…' : 'Enviar respuesta'}
          </button>
        </form>
      )}
    </section>
  )
}
