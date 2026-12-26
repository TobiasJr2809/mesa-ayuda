import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types.ts'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey) {
  throw new Error('Faltan los datos de Supabase. Copia .env.example como .env.local y complétalo.')
}

export const supabase = createClient<Database>(url, publishableKey)
