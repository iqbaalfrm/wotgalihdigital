import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';
import {
  canManageKonten,
  canManagePengajuan,
  canManageUsers,
  normalizeAdminRole,
} from '@/lib/roles';

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Halaman login harus selalu bisa diakses.
  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  const authSecret =
    process.env.NEXTAUTH_SECRET ||
    process.env.SUPABASE_JWT_SECRET ||
    (process.env.NODE_ENV === 'development'
      ? 'wotgalih-digital-dev-auth-secret-2026'
      : undefined);

  const token = await getToken({
    req,
    secret: authSecret,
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

  const role = normalizeAdminRole(token.role as string | undefined);
  const isApi = pathname.startsWith('/api/admin');

  const deny = (message: string) =>
    isApi
      ? NextResponse.json({ success: false, error: message }, { status: 403 })
      : NextResponse.redirect(new URL('/admin', req.url));

  // Pengguna & role: khusus super_admin
  const needsUsers =
    pathname.startsWith('/admin/pengguna') || pathname.startsWith('/api/admin/users');
  if (needsUsers && !canManageUsers(role)) {
    return deny('Menu pengguna hanya dapat diakses Administrator.');
  }

  // Konten web: super_admin & editor
  const needsContent =
    pathname.startsWith('/admin/konten') ||
    pathname.startsWith('/admin/halaman') ||
    pathname.startsWith('/admin/menu') ||
    pathname.startsWith('/admin/perangkat-desa') ||
    pathname.startsWith('/api/admin/content') ||
    pathname.startsWith('/api/admin/pages') ||
    pathname.startsWith('/api/admin/menu') ||
    pathname.startsWith('/api/admin/perangkat');
  if (needsContent && !canManageKonten(role)) {
    return deny('Konten hanya dapat dikelola Administrator atau Editor Konten.');
  }

  // Pengajuan surat: super_admin & operator (GET list dashboard tetap boleh untuk semua role)
  const isPengajuanPage = pathname.startsWith('/admin/pengajuan');
  const isPengajuanWriteApi =
    pathname.startsWith('/api/admin/pengajuan/') || pathname === '/api/admin/pengajuan/export';
  if ((isPengajuanPage || isPengajuanWriteApi) && !canManagePengajuan(role)) {
    return deny('Pengajuan surat hanya dapat dikelola Administrator atau Operator Pelayanan.');
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/(.*)', '/admin', '/api/admin/(.*)', '/api/admin'],
};
