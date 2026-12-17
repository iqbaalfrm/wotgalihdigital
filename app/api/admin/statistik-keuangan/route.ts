import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import path from 'path';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageKonten } from '@/lib/roles';

export const dynamic = 'force-dynamic';

const ALLOWED_YEARS = new Set(['2024', '2025', '2026']);

function getFilePath(tahun: string) {
  return path.join(process.cwd(), 'public', 'neg', 'api', `statistik-keuangan-${tahun}.json`);
}

export async function GET(req: NextRequest) {
  const auth = await getAdminSession();
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 401 });
  }
  if (!canManageKonten(auth.role)) {
    return NextResponse.json({ success: false, error: 'Izin ditolak.' }, { status: 403 });
  }

  const tahun = req.nextUrl.searchParams.get('tahun') || '2026';
  if (!ALLOWED_YEARS.has(tahun) || !existsSync(getFilePath(tahun))) {
    return NextResponse.json({ success: false, error: 'Data tahun tidak tersedia.' }, { status: 404 });
  }

  const data = JSON.parse(readFileSync(getFilePath(tahun), 'utf8'));
  return NextResponse.json({ success: true, apbdesa: data.apbdesa });
}

export async function PUT(req: NextRequest) {
  const auth = await getAdminSession();
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 401 });
  }
  if (!canManageKonten(auth.role)) {
    return NextResponse.json({ success: false, error: 'Izin ditolak.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const tahun = String(body.tahun || '2026');
    const filePath = getFilePath(tahun);
    if (!ALLOWED_YEARS.has(tahun) || !existsSync(filePath)) {
      return NextResponse.json({ success: false, error: 'Data tahun tidak tersedia.' }, { status: 404 });
    }

    const data = JSON.parse(readFileSync(filePath, 'utf8'));
    data.apbdesa = {
      tahun,
      total_pendapatan: Number(body.total_pendapatan) || 0,
      realisasi_pendapatan: Number(body.realisasi_pendapatan) || 0,
      total_belanja: Number(body.total_belanja) || 0,
      realisasi_belanja: Number(body.realisasi_belanja) || 0,
      total_pembiayaan: Number(body.total_pembiayaan) || 0,
      realisasi_pembiayaan: Number(body.realisasi_pembiayaan) || 0,
    };

    writeFileSync(filePath, JSON.stringify(data), 'utf8');
    return NextResponse.json({ success: true, apbdesa: data.apbdesa });
  } catch (err) {
    console.error('Update APBDesa error:', err);
    return NextResponse.json({ success: false, error: 'Gagal menyimpan data APBDesa.' }, { status: 500 });
  }
}
