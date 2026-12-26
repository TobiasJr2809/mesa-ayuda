import { Link, useSearchParams } from 'react-router'
import { FilterBar } from '../components/FilterBar.tsx'
import { StatusChip } from '../components/StatusChip.tsx'
import { formatDate, matchesSearch, priorityLabel, statuses } from '../requests/format.ts'
import { useRequests } from '../requests/requests.ts'
import type { RequestStatus } from '../types.ts'

type Filter = RequestStatus | 'todas'

const filterLabel: Record<Filter, string> = {
  todas: 'Todas',
  abierta: 'Abiertas',
  en_proceso: 'En proceso',
  resuelta: 'Resueltas',
}

const filters: Filter[] = ['todas', ...statuses]

export function InboxPage() {
  const { requests } = useRequests()

  // El filtro va en la dirección para no perderlo al abrir una solicitud y volver.
  const [params, setParams] = useSearchParams()
  const filter = filters.find((item) => item === params.get('estado')) ?? 'todas'
  const search = params.get('buscar') ?? ''

  function updateParams(nextFilter: Filter, nextSearch: string) {
    const next = new URLSearchParams()
    if (nextFilter !== 'todas') next.set('estado', nextFilter)
    if (nextSearch) next.set('buscar', nextSearch)
    setParams(next, { replace: true })
  }

  const byStatus = (value: Filter) =>
    value === 'todas' ? requests : requests.filter((request) => request.status === value)

  const visible = byStatus(filter).filter((request) =>
    matchesSearch(search, [String(request.id), request.title, request.requester, request.equipmentCode ?? '']),
  )

  const pending = requests.filter((request) => request.status !== 'resuelta')
  const urgent = pending.filter((request) => request.priority === 'alta').length

  return (
    <div className="page">
      <title>Bandeja | Mesa de ayuda</title>

      <header>
        <h1>Bandeja</h1>
        <p className="muted">
          Sin resolver: {pending.length}. De prioridad alta: {urgent}.
        </p>
      </header>

      <FilterBar
        options={filters.map((value) => ({ value, label: filterLabel[value], count: byStatus(value).length }))}
        selected={filter}
        onSelect={(value) => updateParams(value, search)}
        searchLabel="Buscar solicitud"
        search={search}
        onSearch={(value) => updateParams(filter, value)}
      />

      {visible.length === 0 ? (
        <p className="card">No hay solicitudes con ese filtro.</p>
      ) : (
        <table className="table inbox">
          <thead>
            <tr>
              <th scope="col">Solicitud</th>
              <th scope="col">Equipo</th>
              <th scope="col">Prioridad</th>
              <th scope="col">Estado</th>
              <th scope="col">Recibida</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((request) => (
              <tr key={request.id}>
                <th scope="row">
                  <Link to={`/bandeja/${request.id}`}>{request.title}</Link>
                  <span className="muted">
                    {request.id}, {request.requester}
                  </span>
                </th>
                <td data-label="Equipo">{request.equipmentCode ?? 'Sin equipo'}</td>
                <td data-label="Prioridad" className={`priority-${request.priority}`}>
                  {priorityLabel[request.priority]}
                </td>
                <td data-label="Estado">
                  <StatusChip status={request.status} />
                </td>
                <td data-label="Recibida">{formatDate(request.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
