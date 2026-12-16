import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageKonten } from '@/lib/roles';
import { prisma } from '@/lib/prisma';
import { perangkatSchema } from '@/lib/perangkat-schema';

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

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { error } = await guard();
  if (error) return error;
  const existing = await prisma.perangkatDesa.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ success: false, error: 'Data perangkat desa tidak ditemukan.' }, { status: 404 });
  }
  try {
    const body = await req.json();
    const validation = perangkatSchema.partial().safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validasi gagal', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { nama, nik, jabatan, fotoUrl, urutan, aktif } = validation.data;
    const data = await prisma.perangkatDesa.update({
      where: { id: params.id },
      data: {
        ...(nama !== undefined ? { nama: nama.trim() } : {}),
        ...(nik !== undefined ? { nik: nik.trim() || null } : {}),
        ...(jabatan !== undefined ? { jabatan: jabatan.trim() } : {}),
        ...(fotoUrl !== undefined ? { fotoUrl: fotoUrl.trim() || null } : {}),
        ...(urutan !== undefined ? { urutan } : {}),
        ...(aktif !== undefined ? { aktif } : {}),
      },
    });
    return NextResponse.json({
      success: true,
      message: 'Data perangkat desa berhasil diperbarui.',
      data,
    });
  } catch (err) {
    console.error('Error updating perangkat:', err);
    return NextResponse.json({ success: false, error: 'Gagal memperbarui perangkat desa.' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { error } = await guard();
  if (error) return error;
  const existing = await prisma.perangkatDesa.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ success: false, error: 'Data perangkat desa tidak ditemukan.' }, { status: 404 });
  }
  await prisma.perangkatDesa.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true, message: 'Perangkat desa berhasil dihapus.' });
}
