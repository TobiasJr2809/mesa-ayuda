import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { StatusTrack } from '../components/StatusTrack.tsx'
import { formatDate, formatEquipment } from '../requests/format.ts'
import { useRequests } from '../requests/requests.ts'
import { useSession } from '../session/session.ts'

function summary(total: number, pending: number) {
  if (total === 0) return 'Aún no has enviado ninguna.'
  return pending === 0 ? 'Todas están resueltas.' : `Tienes ${pending} sin resolver.`
}

export function MyRequestsPage() {
  const { session } = useSession()
  const { requests, equipment } = useRequests()

  const mine = requests.filter((request) => request.requesterId === session?.id)
  const pending = mine.filter((request) => request.status !== 'resuelta').length

  return (
    <div className="page">
      <title>Mis solicitudes | Mesa de ayuda</title>

      <header className="page-head">
        <div>
          <h1>Mis solicitudes</h1>
          <p className="muted">{summary(mine.length, pending)}</p>
        </div>
        <Link to="/nueva" className="button">
          <Plus aria-hidden="true" size={20} />
          Nueva solicitud
        </Link>
      </header>

      <ul className="request-list">
        {mine.map((request) => (
          <li key={request.id}>
            <Link to={`/solicitudes/${request.id}`} className="card request-card">
              <span>
                <strong>{request.title}</strong>
                <span className="muted">
                  Solicitud {request.id}. {formatEquipment(request.equipmentCode, equipment)}
                </span>
                <span className="muted">{formatDate(request.createdAt)}</span>
              </span>
              <StatusTrack status={request.status} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
