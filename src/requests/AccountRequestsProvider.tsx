import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { LoadError, Loading } from '../components/LoadStatus.tsx'
import { supabase } from '../lib/supabase.ts'
import type { Equipment, RequestStatus, SupportRequest } from '../types.ts'
import { fetchEquipment, fetchRequests } from './accountData.ts'
import { RequestsContext, type NewRequest } from './requests.ts'

type Data = { requests: SupportRequest[]; equipment: Equipment[] }

export function AccountRequestsProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null)
  const [failed, setFailed] = useState(false)

  // Si falla y ya había datos en pantalla, se conservan.
  const load = useCallback(
    () =>
      Promise.all([fetchRequests(), fetchEquipment()]).then(
        ([requests, equipment]) => {
          setData({ requests, equipment })
          setFailed(false)
        },
        () => setFailed(true),
      ),
    [],
  )

  // Al volver a la pestaña se buscan los cambios que hicieron otras personas.
  useEffect(() => {
    void load()
    window.addEventListener('focus', load)
    return () => window.removeEventListener('focus', load)
  }, [load])

  async function createRequest(request: NewRequest) {
    const { data: created } = await supabase
      .from('solicitudes')
      .insert({
        titulo: request.title,
        descripcion: request.description,
        equipo_codigo: request.equipmentCode,
        prioridad: request.priority,
      })
      .select('id')
      .single()
      .throwOnError()
    await load()
    return created.id
  }

  async function addComment(requestId: number, text: string) {
    await supabase.from('comentarios').insert({ solicitud_id: requestId, texto: text }).throwOnError()
    await load()
  }

  async function changeStatus(requestId: number, status: RequestStatus) {
    await supabase.from('solicitudes').update({ estado: status }).eq('id', requestId).throwOnError()
    await load()
  }

  async function addEquipment(item: Equipment) {
    await supabase
      .from('equipos')
      .insert({ codigo: item.code, tipo: item.type, lugar: item.place, a_cargo_de: item.assignedTo })
      .throwOnError()
    await load()
  }

  if (!data) return failed ? <LoadError onRetry={load} /> : <Loading />

  return (
    <RequestsContext value={{ ...data, createRequest, addComment, changeStatus, addEquipment }}>
      {children}
    </RequestsContext>
  )
}
