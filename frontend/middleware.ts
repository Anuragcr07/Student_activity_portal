import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  const role = request.cookies.get('user_role')?.value;
  const { pathname } = request.nextUrl;

  // 1. REDIRECT FROM LOGIN: If user is logged in and tries to access /login
  if (pathname === '/login' && token) {
    if (role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // 2. PROTECT ADMIN ROUTE: Prevent non-admins or logged-out users from entering /admin
  if (pathname.startsWith('/admin')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', request.url)); // Send students to dashboard
    }
  }

  // 3. PROTECT STUDENT ROUTES: Prevent logged-out users or Admins from entering student areas
  const studentRoutes = ['/dashboard', '/onboarding', '/resume-analysis'];
  const isStudentRoute = studentRoutes.some(path => pathname.startsWith(path));

  if (isStudentRoute) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', request.url)); // Send admin to admin panel
    }
  }

  return NextResponse.next();
}

export const config = {
  /*
   * Match all request paths except for the ones starting with:
   * - api (API routes)
   * - _next/static (static files)
   * - _next/image (image optimization files)
   * - favicon.ico (favicon file)
   */
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};