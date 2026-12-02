import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase is optional at build time so the landing page and the demo journal
 * work with no configuration at all. Anything that needs a real account calls
 * `getSupabase()` and surfaces a configuration error instead of crashing.
 */

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

// Guard against a copied `.env.example` being mistaken for a real project.
const looksLikePlaceholder = (value: string) =>
  value.length === 0 ||
  value.includes('your-project-ref') ||
  value.includes('your-anon-public-key') ||
  value.includes('your-project.supabase.co')

export const isSupabaseConfigured =
  !looksLikePlaceholder(rawUrl) && !looksLikePlaceholder(rawKey)

export class SupabaseConfigError extends Error {
  constructor() {
    super(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.',
    )
    this.name = 'SupabaseConfigError'
  }
}

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) throw new SupabaseConfigError()
  if (client) return client

  client = createClient(rawUrl, rawKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      // Required for email confirmation and password-recovery links.
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  })

  return client
}
