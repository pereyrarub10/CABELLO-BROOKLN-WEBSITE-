import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const userRole = req.auth?.user?.role;

  // Public routes that don't require authentication
  const publicRoutes = ['/', '/booking', '/shop', '/membership', '/auth/signin', '/auth/signup'];
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  // Admin routes
  const isAdminRoute = pathname.startsWith('/admin');

  // Client portal routes
  const isPortalRoute = pathname.startsWith('/portal');

  // Redirect logged-in users away from auth pages
  if (isLoggedIn && pathname.startsWith('/auth/')) {
    return NextResponse.redirect(new URL('/portal', req.url));
  }

  // Protect admin routes
  if (isAdminRoute && (!isLoggedIn || (userRole !== 'ADMIN' && userRole !== 'STAFF'))) {
    return NextResponse.redirect(new URL('/auth/signin', req.url));
  }

  // Protect portal routes
  if (isPortalRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL('/auth/signin', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
