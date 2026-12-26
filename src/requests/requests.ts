import { createContext, use } from 'react'
import type { Equipment, RequestStatus, SupportRequest } from '../types.ts'

export type NewRequest = Pick<SupportRequest, 'title' | 'description' | 'equipmentCode' | 'priority'>

/** Lo mismo para invitados y cuentas. Las acciones fallan con un error si no se pudo guardar. */
export type RequestsContextValue = {
  requests: SupportRequest[]
  equipment: Equipment[]
  /** Crea la solicitud y devuelve su número. */
  createRequest: (data: NewRequest) => Promise<number>
  addComment: (requestId: number, text: string) => Promise<void>
  /** Cambia el estado. Si nadie atendía la solicitud, queda a cargo del técnico actual. */
  changeStatus: (requestId: number, status: RequestStatus) => Promise<void>
  addEquipment: (item: Equipment) => Promise<void>
}

export const RequestsContext = createContext<RequestsContextValue | null>(null)

export function useRequests() {
  const value = use(RequestsContext)
  if (!value) throw new Error('useRequests debe usarse dentro de RequestsProvider')
  return value
}

export const saveErrorMessage = 'No se pudo guardar. Revisa tu internet y vuelve a intentar.'
