import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Halaman login harus selalu bisa diakses.
  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    // API harus mengembalikan JSON agar client tidak gagal mem-parsing HTML redirect.
    if (pathname.startsWith('/api/admin')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Akses ditolak. Silakan login sebagai perangkat desa.',
        },
        { status: 401 }
      );
    }

    const loginUrl = new URL('/admin/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/(.*)', '/admin', '/api/admin/(.*)', '/api/admin'],
};
