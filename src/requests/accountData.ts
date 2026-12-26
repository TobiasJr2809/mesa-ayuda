import { supabase } from '../lib/supabase.ts'
import type { Equipment, Priority, RequestStatus, Role, SupportRequest } from '../types.ts'

// Las reglas de Supabase deciden qué filas llegan: un usuario recibe las suyas y el técnico, todas.
export async function fetchRequests(): Promise<SupportRequest[]> {
  const { data } = await supabase
    .from('solicitudes')
    .select(
      `id, titulo, descripcion, solicitante_id, equipo_codigo, prioridad, estado, creado_en,
      solicitante:perfiles!solicitudes_solicitante_id_fkey (nombre),
      tecnico:perfiles!solicitudes_tecnico_id_fkey (nombre),
      comentarios (id, texto, creado_en, autor_id, autor:perfiles!comentarios_autor_id_fkey (nombre, rol))`,
    )
    .order('creado_en', { ascending: false })
    .order('creado_en', { referencedTable: 'comentarios' })
    .throwOnError()

  return data.map((row) => ({
    id: row.id,
    title: row.titulo,
    description: row.descripcion,
    requesterId: row.solicitante_id,
    requester: row.solicitante?.nombre ?? 'Usuario',
    equipmentCode: row.equipo_codigo,
    priority: row.prioridad as Priority,
    status: row.estado as RequestStatus,
    technician: row.tecnico?.nombre ?? null,
    createdAt: row.creado_en,
    comments: row.comentarios.map((comment) => ({
      id: String(comment.id),
      authorId: comment.autor_id,
      author: comment.autor?.nombre ?? 'Técnico',
      role: (comment.autor?.rol ?? 'tecnico') as Role,
      text: comment.texto,
      createdAt: comment.creado_en,
    })),
  }))
}

export async function fetchEquipment(): Promise<Equipment[]> {
  const { data } = await supabase.from('equipos').select('codigo, tipo, lugar, a_cargo_de').throwOnError()

  return data
    .map((row) => ({
      code: row.codigo,
      type: row.tipo as Equipment['type'],
      place: row.lugar,
      assignedTo: row.a_cargo_de,
    }))
    .sort((a, b) => a.code.localeCompare(b.code, 'es', { numeric: true }))
}
