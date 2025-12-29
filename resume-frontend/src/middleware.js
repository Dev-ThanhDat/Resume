import { NextResponse } from 'next/server';

const isMaintenance = process.env.NEXT_PUBLIC_MAINTENANCE;

export function middleware(req) {
  if (isMaintenance === 'true' && !req.nextUrl.pathname.startsWith('/bao-tri')) {
    const maintenanceUrl = new URL('/bao-tri', req.url);
    return NextResponse.redirect(maintenanceUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
