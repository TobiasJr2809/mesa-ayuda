import { useState, type FormEvent } from 'react'
import { saveErrorMessage, useRequests } from '../requests/requests.ts'
import type { Equipment } from '../types.ts'

const types: Equipment['type'][] = ['Computador', 'Portátil', 'Cámara']

export function EquipmentForm({ onClose }: { onClose: () => void }) {
  const { equipment, addEquipment } = useRequests()
  const [code, setCode] = useState('')
  const [type, setType] = useState<Equipment['type']>('Computador')
  const [place, setPlace] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const item: Equipment = {
      code: code.trim().toUpperCase(),
      type,
      place: place.trim(),
      assignedTo: assignedTo.trim(),
    }
    if (!item.code || !item.place || !item.assignedTo) {
      setError('Completa el código, el lugar y la persona a cargo.')
      return
    }
    if (equipment.some((existing) => existing.code === item.code)) {
      setError(`Ya existe un equipo con el código ${item.code}.`)
      return
    }
    setSending(true)
    setError('')
    try {
      await addEquipment(item)
      onClose()
    } catch {
      setError(saveErrorMessage)
      setSending(false)
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <h2>Agregar equipo</h2>
      <label className="field">
        Código
        <input
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Ejemplo: PC-20"
          maxLength={20}
          required
        />
      </label>
      <label className="field">
        Tipo
        <select value={type} onChange={(event) => setType(event.target.value as Equipment['type'])}>
          {types.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className="field">
        Lugar
        <input value={place} onChange={(event) => setPlace(event.target.value)} maxLength={60} required />
      </label>
      <label className="field">
        A cargo de
        <input value={assignedTo} onChange={(event) => setAssignedTo(event.target.value)} maxLength={60} required />
      </label>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="button" disabled={sending}>
          {sending ? 'Guardando…' : 'Guardar equipo'}
        </button>
        <button type="button" className="button button-secondary" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  )
}
