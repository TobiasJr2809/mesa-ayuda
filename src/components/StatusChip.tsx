import { statuses, statusLabel } from '../requests/format.ts'
import type { RequestStatus } from '../types.ts'

export function StatusChip({ status }: { status: RequestStatus }) {
  const current = statuses.indexOf(status)

  return (
    <span className={`chip chip-${status}`}>
      <span className="chip-steps" aria-hidden="true">
        {statuses.map((step, index) => (
          <span key={step} className={index <= current ? 'is-done' : undefined} />
        ))}
      </span>
      {statusLabel[status]}
    </span>
  )
}
