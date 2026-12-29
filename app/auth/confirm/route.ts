import type { NextRequest } from 'next/server'
import { handleConfirmationRequest } from '@/lib/auth/confirm-request'

export async function GET(request: NextRequest) {
  return handleConfirmationRequest(request)
}
