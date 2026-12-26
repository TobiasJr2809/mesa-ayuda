// Forma de las tablas de Supabase. Si cambian, actualiza este archivo.

type Profile = {
  id: string
  nombre: string
  rol: string
  creado_en: string
}

type EquipmentRow = {
  codigo: string
  tipo: string
  lugar: string
  a_cargo_de: string
  creado_en: string
}

type RequestRow = {
  id: number
  titulo: string
  descripcion: string
  solicitante_id: string
  equipo_codigo: string | null
  prioridad: string
  estado: string
  tecnico_id: string | null
  creado_en: string
}

type CommentRow = {
  id: number
  solicitud_id: number
  autor_id: string
  texto: string
  creado_en: string
}

export type Database = {
  public: {
    Tables: {
      perfiles: { Row: Profile; Insert: never; Update: never; Relationships: [] }
      equipos: {
        Row: EquipmentRow
        Insert: Omit<EquipmentRow, 'creado_en'>
        Update: never
        Relationships: []
      }
      solicitudes: {
        Row: RequestRow
        Insert: Pick<RequestRow, 'titulo' | 'descripcion' | 'equipo_codigo' | 'prioridad'>
        Update: Pick<RequestRow, 'estado'>
        Relationships: [
          {
            foreignKeyName: 'solicitudes_solicitante_id_fkey'
            columns: ['solicitante_id']
            isOneToOne: false
            referencedRelation: 'perfiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'solicitudes_tecnico_id_fkey'
            columns: ['tecnico_id']
            isOneToOne: false
            referencedRelation: 'perfiles'
            referencedColumns: ['id']
          },
        ]
      }
      comentarios: {
        Row: CommentRow
        Insert: Pick<CommentRow, 'solicitud_id' | 'texto'>
        Update: never
        Relationships: [
          {
            foreignKeyName: 'comentarios_solicitud_id_fkey'
            columns: ['solicitud_id']
            isOneToOne: false
            referencedRelation: 'solicitudes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'comentarios_autor_id_fkey'
            columns: ['autor_id']
            isOneToOne: false
            referencedRelation: 'perfiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<never, never>
    Functions: Record<never, never>
  }
}
