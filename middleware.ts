import { NextRequest, NextResponse } from 'next/server';

/**
 * Edge gate: anything under /(dash) requires a session cookie to exist.
 * (Full cryptographic verification happens server-side in getSession();
 * this just blocks unauthenticated navigation cheaply.)
 */
export function middleware(req: NextRequest) {
  const hasSession = req.cookies.has('__session');
  const { pathname } = req.nextUrl;

  const isLogin = pathname.startsWith('/login');
  const isPublic = isLogin || pathname.startsWith('/api/session');

  if (!hasSession && !isPublic) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (hasSession && isLogin) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
