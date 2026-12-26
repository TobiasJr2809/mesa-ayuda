import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { saveErrorMessage, useRequests } from '../requests/requests.ts'
import type { Priority } from '../types.ts'

export function NewRequestPage() {
  const { equipment, createRequest } = useRequests()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [equipmentCode, setEquipmentCode] = useState('')
  const [priority, setPriority] = useState<Priority>('media')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    // "required" acepta espacios en blanco, por eso se revisa también aquí.
    if (!title.trim() || !description.trim()) {
      setError('Escribe qué falla y cuéntanos un poco más.')
      return
    }
    setSending(true)
    setError('')
    try {
      const id = await createRequest({
        title: title.trim(),
        description: description.trim(),
        equipmentCode: equipmentCode || null,
        priority,
      })
      navigate(`/solicitudes/${id}`, { replace: true })
    } catch {
      setError(saveErrorMessage)
      setSending(false)
    }
  }

  return (
    <div className="page">
      <title>Nueva solicitud | Mesa de ayuda</title>

      <header>
        <h1>Nueva solicitud</h1>
        <p className="muted">Un técnico la recibirá apenas la envíes.</p>
      </header>

      <form className="card form" onSubmit={handleSubmit}>
        <label className="field">
          ¿Qué falla?
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ejemplo: la impresora no imprime"
            maxLength={100}
            required
          />
        </label>

        <label className="field">
          Cuéntanos más
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Desde cuándo pasa, qué mensaje aparece y qué has intentado"
            rows={4}
            maxLength={1000}
            required
          />
        </label>

        <div className="field-row">
          <label className="field">
            Equipo
            <select value={equipmentCode} onChange={(event) => setEquipmentCode(event.target.value)}>
              <option value="">No es de un equipo</option>
              {equipment.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.code}, {item.place}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            ¿Qué tan urgente es?
            <select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
              <option value="alta">Alta: no puedo trabajar</option>
              <option value="media">Media: puedo trabajar a medias</option>
              <option value="baja">Baja: puede esperar</option>
            </select>
          </label>
        </div>

        {error && <p className="error" role="alert">{error}</p>}

        <div className="form-actions">
          <button type="submit" className="button" disabled={sending}>
            {sending ? 'Enviando…' : 'Enviar solicitud'}
          </button>
          <Link to="/solicitudes" className="button button-secondary">Cancelar</Link>
        </div>
      </form>
    </div>
  )
}
