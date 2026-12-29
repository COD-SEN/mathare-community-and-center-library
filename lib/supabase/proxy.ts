import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import {
  ADMIN_HOME_PATH,
  ADMIN_LOGIN_PATH,
  ADMIN_RESET_PASSWORD_PATH,
  LOGIN_PATH,
  STUDENT_DASHBOARD_PATH,
  sanitizeNextPath,
} from '@/lib/auth/paths'
import { isSupabaseConfigured } from '@/lib/supabase/config'

const PROTECTED_PREFIXES = [STUDENT_DASHBOARD_PATH, ADMIN_HOME_PATH]
const GUEST_ONLY_PATHS = ['/auth/login', '/auth/sign-up']

function redirectWithSessionCookies(url: URL, response: NextResponse) {
  const redirect = NextResponse.redirect(url)
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
  return redirect
}

export async function updateSession(request: NextRequest) {
  // The Student Hub needs Supabase credentials. Without them, let every
  // request through so the public site keeps working.
  if (!isSupabaseConfigured()) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: { secure: process.env.NODE_ENV === 'production' },
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // Must stay directly after createServerClient: getUser() refreshes the
  // session and writes the rotated cookies onto supabaseResponse.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname, searchParams, search } = request.nextUrl

  // A confirmation link that fell back to the site root still needs to reach
  // the handler that can verify it.
  if (pathname === '/' && (searchParams.has('code') || searchParams.has('token_hash'))) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/confirm'
    return NextResponse.redirect(url)
  }

  // Supabase sends users here when a confirmation link is rejected.
  if (pathname === '/' && (searchParams.has('error') || searchParams.has('error_code'))) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/error'
    return NextResponse.redirect(url)
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )

  const isAdminArea = pathname === ADMIN_HOME_PATH || pathname.startsWith(`${ADMIN_HOME_PATH}/`)
  const isAdminLogin = pathname === ADMIN_LOGIN_PATH
  const isAdminPasswordReset = pathname === ADMIN_RESET_PASSWORD_PATH

  if (isProtected && !user && !isAdminLogin && !isAdminPasswordReset) {
    const url = request.nextUrl.clone()
    url.pathname = isAdminArea ? ADMIN_LOGIN_PATH : LOGIN_PATH
    url.search = `?next=${encodeURIComponent(`${pathname}${search}`)}`
    return redirectWithSessionCookies(url, supabaseResponse)
  }

  if (user && (isAdminLogin || GUEST_ONLY_PATHS.includes(pathname))) {
    const url = request.nextUrl.clone()
    const fallback = isAdminLogin ? ADMIN_HOME_PATH : STUDENT_DASHBOARD_PATH
    url.pathname = sanitizeNextPath(searchParams.get('next'), fallback)
    url.search = ''
    return redirectWithSessionCookies(url, supabaseResponse)
  }

  return supabaseResponse
}
