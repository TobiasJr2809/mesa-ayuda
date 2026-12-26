import { ChevronLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Conversation } from '../components/Conversation.tsx'
import { StatusActions } from '../components/StatusActions.tsx'
import { StatusTrack } from '../components/StatusTrack.tsx'
import { formatDate, formatEquipment, priorityLabel } from '../requests/format.ts'
import { useRequests } from '../requests/requests.ts'
import { useSession } from '../session/session.ts'

export function RequestDetailPage() {
  const { id } = useParams()
  const { session } = useSession()
  const { requests, equipment } = useRequests()

  const isTechnician = session?.role === 'tecnico'

  // El técnico puede abrir todas; un usuario, solo las suyas.
  const request = requests.find(
    (item) => item.id === Number(id) && (isTechnician || item.requesterId === session?.id),
  )

  const back = (
    <Link to={isTechnician ? '/bandeja' : '/solicitudes'} className="back">
      <ChevronLeft aria-hidden="true" size={20} />
      {isTechnician ? 'Bandeja' : 'Mis solicitudes'}
    </Link>
  )

  if (!request) {
    return (
      <div className="page">
        <title>Solicitud no encontrada | Mesa de ayuda</title>
        {back}
        <h1>No encontramos esa solicitud</h1>
      </div>
    )
  }

  return (
    <div className="page">
      <title>{`${request.title} | Mesa de ayuda`}</title>
      {back}
      <header>
        <h1>{request.title}</h1>
        <p className="muted">Enviada: {formatDate(request.createdAt)}</p>
      </header>

      <div className="detail">
        <section className="card detail-status">
          <h2>Estado</h2>
          <StatusTrack status={request.status} />
          {isTechnician && <StatusActions request={request} />}
          {!isTechnician && request.status === 'abierta' && (
            <p className="muted">Ya la recibimos. Un técnico la revisará pronto.</p>
          )}
        </section>

        <Conversation key={request.id} request={request} />

        <section className="card detail-data">
          <h2>Datos</h2>
          <dl>
            <dt>Solicitud</dt>
            <dd>{request.id}</dd>
            <dt>Reportó</dt>
            <dd>{request.requester}</dd>
            <dt>Equipo</dt>
            <dd>{formatEquipment(request.equipmentCode, equipment)}</dd>
            <dt>Prioridad</dt>
            <dd>{priorityLabel[request.priority]}</dd>
            <dt>Técnico</dt>
            <dd>{request.technician ?? 'Sin asignar'}</dd>
          </dl>
        </section>
      </div>
    </div>
  )
}
