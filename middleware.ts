import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Protect admin dashboard routes (but not the login page itself)
  if (
    pathname.startsWith('/dev-tools-9x/dashboard') ||
    pathname.startsWith('/api/admin/projects') ||
    pathname.startsWith('/api/admin/settings') ||
    pathname.startsWith('/api/admin/keys')
  ) {
    const session = request.cookies.get('admin_session')
    if (session?.value !== 'authenticated') {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return NextResponse.redirect(new URL('/dev-tools-9x', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dev-tools-9x/dashboard/:path*', '/api/admin/:path*'],
}
