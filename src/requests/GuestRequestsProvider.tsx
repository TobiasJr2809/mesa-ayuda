import { useState, type ReactNode } from 'react'
import type { Session } from '../session/session.ts'
import type { Equipment, RequestStatus, SupportRequest } from '../types.ts'
import { createGuestRequests, guestEquipment } from './guestData.ts'
import { RequestsContext, type NewRequest } from './requests.ts'

const REQUESTS_KEY = 'mesa-ayuda:solicitudes:2'
const EQUIPMENT_KEY = 'mesa-ayuda:equipos'

function readRequests(): SupportRequest[] {
  const stored = sessionStorage.getItem(REQUESTS_KEY)
  return stored ? JSON.parse(stored) : createGuestRequests()
}

function readEquipment(): Equipment[] {
  const stored = sessionStorage.getItem(EQUIPMENT_KEY)
  return stored ? JSON.parse(stored) : guestEquipment
}

// Estos datos viven en la pestaña del navegador y se borran al cerrarla.
export function GuestRequestsProvider({ session, children }: { session: Session; children: ReactNode }) {
  const [requests, setRequests] = useState(readRequests)
  const [equipment, setEquipment] = useState(readEquipment)

  function saveRequests(next: SupportRequest[]) {
    sessionStorage.setItem(REQUESTS_KEY, JSON.stringify(next))
    setRequests(next)
  }

  function updateRequest(id: number, change: (request: SupportRequest) => SupportRequest) {
    saveRequests(requests.map((request) => (request.id === id ? change(request) : request)))
  }

  async function createRequest(data: NewRequest) {
    const id = Math.max(...requests.map((request) => request.id)) + 1
    const request: SupportRequest = {
      ...data,
      id,
      requesterId: session.id,
      requester: session.name,
      status: 'abierta',
      technician: null,
      createdAt: new Date().toISOString(),
      comments: [],
    }
    saveRequests([request, ...requests])
    return id
  }

  async function addComment(requestId: number, text: string) {
    updateRequest(requestId, (request) => ({
      ...request,
      comments: [
        ...request.comments,
        {
          id: `${requestId}-${request.comments.length + 1}`,
          authorId: session.id,
          author: session.name,
          role: session.role,
          text,
          createdAt: new Date().toISOString(),
        },
      ],
    }))
  }

  async function changeStatus(requestId: number, status: RequestStatus) {
    updateRequest(requestId, (request) => ({
      ...request,
      status,
      technician: request.technician ?? session.name,
    }))
  }

  async function addEquipment(item: Equipment) {
    const next = [...equipment, item].sort((a, b) => a.code.localeCompare(b.code, 'es', { numeric: true }))
    sessionStorage.setItem(EQUIPMENT_KEY, JSON.stringify(next))
    setEquipment(next)
  }

  return (
    <RequestsContext value={{ requests, equipment, createRequest, addComment, changeStatus, addEquipment }}>
      {children}
    </RequestsContext>
  )
}
