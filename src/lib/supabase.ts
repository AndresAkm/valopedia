import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function isValidSupabaseConfig(url: string, anonKey: string): boolean {
  return (
    url.trim().length > 0 && anonKey.trim().length > 0 && isHttpUrl(url.trim())
  )
}

export const isSupabaseConfigured = isValidSupabaseConfig(rawUrl, rawAnonKey)

let cachedClient: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null
  if (!cachedClient) {
    cachedClient = createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 30,
        },
      },
    })
  }
  return cachedClient
}
