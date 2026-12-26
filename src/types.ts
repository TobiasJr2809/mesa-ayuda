export type Role = 'usuario' | 'tecnico'

export type RequestStatus = 'abierta' | 'en_proceso' | 'resuelta'

export type Priority = 'alta' | 'media' | 'baja'

export type Equipment = {
  code: string
  type: 'Computador' | 'Portátil' | 'Cámara'
  place: string
  assignedTo: string
}

export type Comment = {
  id: string
  authorId: string
  author: string
  role: Role
  text: string
  createdAt: string
}

export type SupportRequest = {
  id: number
  title: string
  description: string
  requesterId: string
  requester: string
  equipmentCode: string | null
  priority: Priority
  status: RequestStatus
  technician: string | null
  createdAt: string
  comments: Comment[]
}
