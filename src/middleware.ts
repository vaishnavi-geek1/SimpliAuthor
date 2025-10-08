import { NextRequest, NextResponse } from 'next/server';

// Public routes that do not require auth
const PUBLIC_PATHS = [
  '/login',
  '/register',
  '/favicon.ico',
  '/_next',
  '/api/health',
  '/privacy', 
  '/contact',
  '/verification',
];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p));
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const hasToken = Boolean(req.cookies.get('authToken')?.value);

  // If user is authenticated and tries to access auth pages, redirect to home
  if (hasToken && (pathname === '/login' || pathname === '/register' || pathname === '/verification')) {
    const redirectTo = req.nextUrl.searchParams.get('redirectTo');
    // const target = redirectTo && redirectTo.startsWith('/') ? redirectTo : '/';
    const target = "/author";
    const url = new URL(target, req.url);
    return NextResponse.redirect(url);
  }

  // Check if the current path is public and bypasses the token check
  if (isPublicPath(pathname)) {
    const res = NextResponse.next();
    // Reduce caching issues on auth pages
    if (pathname === '/login' || pathname === '/register' || pathname === '/verification') {
      res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.headers.set('Pragma', 'no-cache');
      res.headers.set('Expires', '0');
    }
    return res;
  }

  // If the user is trying to access a protected page without a token, redirect to login
  if (!hasToken) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/health).*)',
  ],
};