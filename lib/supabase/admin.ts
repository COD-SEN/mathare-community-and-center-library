import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Service-role client for server-only storage work (story photographs).
 * Only import this from server actions, route handlers and server components
 * that have already authorised the caller as an administrator.
 */
export function createAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY
  if (!url || !serviceKey) return null

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}
