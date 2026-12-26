import { useEffect, useRef, useState } from 'react'
import { Cctv, Laptop, Monitor, Plus, type LucideIcon } from 'lucide-react'
import { EquipmentForm } from '../components/EquipmentForm.tsx'
import { FilterBar } from '../components/FilterBar.tsx'
import { matchesSearch } from '../requests/format.ts'
import { useRequests } from '../requests/requests.ts'
import type { Equipment } from '../types.ts'

type Filter = 'todos' | 'computadores' | 'camaras'

const icons: Record<Equipment['type'], LucideIcon> = {
  Computador: Monitor,
  Portátil: Laptop,
  Cámara: Cctv,
}

export function EquipmentPage() {
  const { equipment, requests } = useRequests()
  const [filter, setFilter] = useState<Filter>('todos')
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  // El formulario se crea al abrir, así siempre aparece vacío.
  useEffect(() => {
    if (adding) dialog.current?.showModal()
  }, [adding])

  const cameras = equipment.filter((item) => item.type === 'Cámara')
  const computers = equipment.filter((item) => item.type !== 'Cámara')
  const groups: Record<Filter, Equipment[]> = { todos: equipment, computadores: computers, camaras: cameras }

  const visible = groups[filter].filter((item) =>
    matchesSearch(search, [item.code, item.type, item.place, item.assignedTo]),
  )

  const pendingFor = (code: string) =>
    requests.filter((request) => request.equipmentCode === code && request.status !== 'resuelta').length

  return (
    <div className="page">
      <title>Equipos | Mesa de ayuda</title>

      <header className="page-head">
        <div>
          <h1>Equipos</h1>
          <p className="muted">
            Con fallas sin resolver: {equipment.filter((item) => pendingFor(item.code) > 0).length} de{' '}
            {equipment.length}.
          </p>
        </div>
        <button type="button" className="button" onClick={() => setAdding(true)}>
          <Plus aria-hidden="true" size={20} />
          Agregar equipo
        </button>
      </header>

      <FilterBar
        options={[
          { value: 'todos', label: 'Todos', count: equipment.length },
          { value: 'computadores', label: 'Computadores', count: computers.length },
          { value: 'camaras', label: 'Cámaras', count: cameras.length },
        ]}
        selected={filter}
        onSelect={setFilter}
        searchLabel="Buscar equipo"
        search={search}
        onSearch={setSearch}
      />

      {visible.length === 0 ? (
        <p className="card">No hay equipos con ese filtro.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Equipo</th>
              <th scope="col">Lugar</th>
              <th scope="col">A cargo de</th>
              <th scope="col">Solicitudes</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => {
              const Icon = icons[item.type]
              const pending = pendingFor(item.code)
              return (
                <tr key={item.code}>
                  <th scope="row">
                    <span className="equipment-name">
                      <Icon aria-hidden="true" size={24} />
                      <span>
                        <strong>{item.code}</strong>
                        <span className="muted">{item.type}</span>
                      </span>
                    </span>
                  </th>
                  <td data-label="Lugar">{item.place}</td>
                  <td data-label="A cargo de">{item.assignedTo}</td>
                  <td data-label="Solicitudes" className={pending > 0 ? 'has-pending' : 'no-pending'}>
                    {pending > 0 ? `${pending} sin resolver` : 'Sin fallas'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {adding && (
        <dialog ref={dialog} className="modal" aria-label="Agregar equipo" onClose={() => setAdding(false)}>
          <EquipmentForm onClose={() => dialog.current?.close()} />
        </dialog>
      )}
    </div>
  )
}
