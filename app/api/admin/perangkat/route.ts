import { NextResponse } from 'next/server';
import { perangkatSchema } from '@/lib/perangkat-schema';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageKonten } from '@/lib/roles';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

async function guard() {
  const auth = await getAdminSession();
  if (!auth) {
    return { error: NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 401 }) };
  }
  if (!canManageKonten(auth.role)) {
    return {
      error: NextResponse.json(
        { success: false, error: 'Data perangkat desa hanya dapat dikelola Administrator atau Editor Konten.' },
        { status: 403 }
      ),
    };
  }
  return { auth };
}

export async function GET() {
  const { error } = await guard();
  if (error) return error;
  const data = await prisma.perangkatDesa.findMany({
    orderBy: [{ urutan: 'asc' }, { createdAt: 'asc' }],
  });
  return NextResponse.json({ success: true, data });
}

export async function POST(req: Request) {
  const { error } = await guard();
  if (error) return error;
  try {
    const body = await req.json();
    const validation = perangkatSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validasi gagal', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { nama, nik, jabatan, fotoUrl, urutan, aktif } = validation.data;
    const data = await prisma.perangkatDesa.create({
      data: {
        nama: nama.trim(),
        nik: nik?.trim() || null,
        jabatan: jabatan.trim(),
        fotoUrl: fotoUrl?.trim() || null,
        urutan: urutan ?? 0,
        aktif: aktif ?? true,
      },
    });
    return NextResponse.json(
      { success: true, message: 'Perangkat desa berhasil ditambahkan.', data },
      { status: 201 }
    );
  } catch (err) {
    console.error('Error creating perangkat:', err);
    return NextResponse.json({ success: false, error: 'Gagal menambah perangkat desa.' }, { status: 500 });
  }
}
