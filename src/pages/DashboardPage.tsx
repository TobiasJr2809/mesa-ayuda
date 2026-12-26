import { Link } from 'react-router'
import { formatDate, priorityLabel, statuses } from '../requests/format.ts'
import { useRequests } from '../requests/requests.ts'
import type { Priority, RequestStatus } from '../types.ts'

const countLabel: Record<RequestStatus, string> = {
  abierta: 'Abiertas',
  en_proceso: 'En proceso',
  resuelta: 'Resueltas',
}

const priorities: Priority[] = ['alta', 'media', 'baja']

const weekday = new Intl.DateTimeFormat('es-CO', { weekday: 'short' })

/** Los últimos 7 días, del más antiguo a hoy. */
function lastDays() {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date()
    day.setDate(day.getDate() - (6 - index))
    return day
  })
}

export function DashboardPage() {
  const { requests } = useRequests()

  const pending = requests.filter((request) => request.status !== 'resuelta')

  const byPriority = priorities.map((priority) => ({
    label: priorityLabel[priority],
    count: pending.filter((request) => request.priority === priority).length,
  }))
  const maxPriority = Math.max(1, ...byPriority.map((item) => item.count))

  const days = lastDays()
  const byDay = days.map((day, index) => ({
    label: index === days.length - 1 ? 'Hoy' : weekday.format(day),
    count: requests.filter((request) => new Date(request.createdAt).toDateString() === day.toDateString()).length,
  }))
  const maxDay = Math.max(1, ...byDay.map((item) => item.count))

  const waiting = requests
    .filter((request) => request.status === 'abierta')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(0, 5)

  return (
    <div className="page dashboard">
      <title>Tablero | Mesa de ayuda</title>

      <header>
        <h1>Tablero</h1>
        <p className="muted">Cómo van todas las solicitudes.</p>
      </header>

      <ul className="card counts">
        {statuses.map((status) => (
          <li key={status} className={`count-${status}`}>
            <Link to={`/bandeja?estado=${status}`}>
              <strong>{requests.filter((request) => request.status === status).length}</strong>
              <span>{countLabel[status]}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="charts">
        <section className="card">
          <h2>Sin resolver, por prioridad</h2>
          <ul className="bars">
            {byPriority.map(({ label, count }) => (
              <li key={label}>
                <span>{label}</span>
                <span className="bar" style={{ width: `${(count / maxPriority) * 100}%` }} />
                <strong>{count}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Recibidas en los últimos 7 días</h2>
          <ul className="columns">
            {byDay.map(({ label, count }) => (
              <li key={label}>
                <div>
                  <strong>{count}</strong>
                  <span className="column" style={{ height: `${(count / maxDay) * 84}px` }} />
                </div>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card">
        <h2>Abiertas que llevan más tiempo esperando</h2>
        {waiting.length === 0 ? (
          <p className="muted">No hay solicitudes abiertas.</p>
        ) : (
          <ul className="waiting">
            {waiting.map((request) => (
              <li key={request.id}>
                <Link to={`/bandeja/${request.id}`}>{request.title}</Link>
                <span className="muted">{formatDate(request.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
