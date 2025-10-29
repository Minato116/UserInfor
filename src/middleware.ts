import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const isLogin = request.nextUrl.pathname.startsWith('/login')
  const isApi = request.nextUrl.pathname.startsWith('/api')
  const hasSession = request.cookies.get('session')?.value === '1'
  if (!isLogin && !isApi && !hasSession) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}


