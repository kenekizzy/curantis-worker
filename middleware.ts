import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function middleware(req: NextRequest) {
  // No JWT to verify here — this cookie is just a presence marker set by useAuthStore
  // (stores/auth.store.ts) on successful login. Actual authorization on every API call
  // is the Bearer accessToken kept in memory; the backend is the source of truth for that.
  const isLoggedIn = req.cookies.has('cg-session');
  const { pathname } = req.nextUrl;
  const isAuthPage =
    pathname.startsWith('/login') || pathname.startsWith('/register') || pathname.startsWith('/forgot-password');
  // /login/google-callback must stay reachable while unauthenticated — it's the page that
  // establishes the session after the backend's Google OAuth redirect lands.
  const isPublicPage = pathname === '/' || isAuthPage;

  if (!isLoggedIn && !isPublicPage) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (isLoggedIn && isPublicPage) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
