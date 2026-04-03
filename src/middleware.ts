import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  const REVIEWER_EMAILS = ['asdi@tin2026.com', 'isna@tin2026.com', 'asni@tin2026.com', 'paperadmin@tin2026.com']

  // ── Redirect jika user CFP nyasar ke /dashboard event ──────────
  // Cek dari user_metadata.role (selalu ada di JWT, tidak butuh DB query)
  if (pathname === '/dashboard' && user) {
    const role = user.user_metadata?.role || user.app_metadata?.role
    if (role === 'cfp_participant') {
      return NextResponse.redirect(new URL('/cfp/dashboard', request.url))
    }
    // Fallback: cek email reviewer yang nyasar ke /dashboard
    if (REVIEWER_EMAILS.includes(user.email || '')) {
      return NextResponse.redirect(new URL('/reviewer/dashboard', request.url))
    }
    // Admin
    if (user.email === 'admin@tin2026.com') {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
  }

  // ── Protected routes yang butuh auth ───────────────────────────
  const isProtectedRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/cfp/dashboard') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/reviewer/dashboard') ||
    pathname.startsWith('/reviewer/review')

  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone()
    if (pathname.startsWith('/reviewer')) {
      url.pathname = '/reviewer/login'
    } else {
      url.pathname = '/login'
    }
    return NextResponse.redirect(url)
  }

  // ── Admin-only routes ──────────────────────────────────────────
  if (pathname.startsWith('/admin') && user?.email !== 'admin@tin2026.com') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // ── Reviewer-only routes ───────────────────────────────────────
  if (
    (pathname.startsWith('/reviewer/dashboard') || pathname.startsWith('/reviewer/review')) &&
    !REVIEWER_EMAILS.includes(user?.email || '')
  ) {
    return NextResponse.redirect(new URL('/reviewer/login', request.url))
  }

  // ── CFP user jangan bisa akses /admin atau /reviewer ──────────
  if (user) {
    const role = user.user_metadata?.role || user.app_metadata?.role
    if (role === 'cfp_participant' && !pathname.startsWith('/cfp') && !pathname.startsWith('/login') && !pathname.startsWith('/register')) {
      if (pathname.startsWith('/admin') || pathname.startsWith('/reviewer')) {
        return NextResponse.redirect(new URL('/cfp/dashboard', request.url))
      }
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
