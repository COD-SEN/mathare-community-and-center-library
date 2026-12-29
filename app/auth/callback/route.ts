import type { NextRequest } from 'next/server'
import { handleConfirmationRequest } from '@/lib/auth/confirm-request'

// The v0 Supabase redirect proxy forwards email links to /auth/callback, so it
// shares the same confirmation handler as /auth/confirm.
export async function GET(request: NextRequest) {
  return handleConfirmationRequest(request)
}
