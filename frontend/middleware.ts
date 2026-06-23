import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  const role = request.cookies.get('user_role')?.value;
  const { pathname } = request.nextUrl;

  
  if (pathname === '/login' && token) {
    if (role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  
  if (pathname.startsWith('/admin')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', request.url)); 
    }
  }

  
  const studentRoutes = ['/dashboard', '/onboarding', '/resume-analysis'];
  const isStudentRoute = studentRoutes.some(path => pathname.startsWith(path));

  if (isStudentRoute) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', request.url)); 
    }
  }

  return NextResponse.next();
}

export const config = {
  
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};