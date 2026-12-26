import { statuses, statusLabel } from '../requests/format.ts'
import type { RequestStatus } from '../types.ts'

export function StatusTrack({ status }: { status: RequestStatus }) {
  const current = statuses.indexOf(status)

  return (
    <div className={`track track-${status}`} role="img" aria-label={`Estado: ${statusLabel[status]}`}>
      {statuses.map((step, index) => (
        <div
          key={step}
          className={['track-step', index <= current && 'is-done', index === current && 'is-current']
            .filter(Boolean)
            .join(' ')}
        >
          {statusLabel[step]}
        </div>
      ))}
    </div>
  )
}
