import { useState } from 'react'
import { saveErrorMessage, useRequests } from '../requests/requests.ts'
import type { RequestStatus, SupportRequest } from '../types.ts'

const actions: Record<RequestStatus, { label: string; next: RequestStatus }> = {
  abierta: { label: 'Atender solicitud', next: 'en_proceso' },
  en_proceso: { label: 'Marcar como resuelta', next: 'resuelta' },
  resuelta: { label: 'Volver a abrir', next: 'en_proceso' },
}

export function StatusActions({ request }: { request: SupportRequest }) {
  const { changeStatus } = useRequests()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const action = actions[request.status]

  async function handleClick() {
    setSending(true)
    setError('')
    try {
      await changeStatus(request.id, action.next)
    } catch {
      setError(saveErrorMessage)
    }
    setSending(false)
  }

  return (
    <div className="status-actions">
      <button
        type="button"
        className={request.status === 'resuelta' ? 'button button-secondary' : 'button'}
        disabled={sending}
        onClick={handleClick}
      >
        {action.label}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  )
}
