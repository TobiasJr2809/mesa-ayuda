import type { Equipment, Priority, RequestStatus } from '../types.ts'

/** Los estados, en el orden en que avanza una solicitud. */
export const statuses: RequestStatus[] = ['abierta', 'en_proceso', 'resuelta']

export const statusLabel: Record<RequestStatus, string> = {
  abierta: 'Abierta',
  en_proceso: 'En proceso',
  resuelta: 'Resuelta',
}

export const priorityLabel: Record<Priority, string> = {
  alta: 'Alta',
  media: 'Media',
  baja: 'Baja',
}

const timeFormat = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' })
const dateFormat = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })

/** "Hoy, 9:10 a. m.", "Ayer, 3:40 p. m." o "22 dic 2026, 9:20 a. m." */
export function formatDate(iso: string) {
  const date = new Date(iso)
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)

  let day = dateFormat.format(date)
  if (date.toDateString() === new Date().toDateString()) day = 'Hoy'
  else if (date.toDateString() === yesterday.toDateString()) day = 'Ayer'

  return `${day}, ${timeFormat.format(date)}`
}

export function formatEquipment(code: string | null, equipment: Equipment[]) {
  if (!code) return 'Sin equipo'
  const item = equipment.find((candidate) => candidate.code === code)
  return item ? `${item.code}, ${item.place}` : code
}

/** Ignora mayúsculas y tildes: "camara" encuentra "Cámara". */
function simplify(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

export function matchesSearch(search: string, fields: string[]) {
  return simplify(fields.join(' ')).includes(simplify(search.trim()))
}
