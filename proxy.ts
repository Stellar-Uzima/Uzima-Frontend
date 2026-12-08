
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ADMIN_SESSION_COOKIE, verifyAdminSessionValue } from '@/lib/server/admin-session';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/admin/signin' || pathname === '/api/admin/session') {
    return NextResponse.next();
  }

  const sessionValue = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (verifyAdminSessionValue(sessionValue)) return NextResponse.next();

  if (pathname.startsWith('/api/admin/')) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const url = request.nextUrl.clone();
  url.pathname = '/admin/signin';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
