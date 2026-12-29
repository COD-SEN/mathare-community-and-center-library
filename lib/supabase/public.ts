import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isSupabaseConfigured } from './config'

let cached: SupabaseClient | null = null

/**
 * Stateless anonymous client for public reads (published stories).
 * Does not read cookies, so pages that rely on it can be cached.
 */
export function createPublicClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null
  if (!cached) {
    cached = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    )
  }
  return cached
}
