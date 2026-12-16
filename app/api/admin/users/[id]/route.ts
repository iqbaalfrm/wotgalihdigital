import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageUsers, normalizeAdminRole } from '@/lib/roles';
import { adminUserUpdateSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

async function guard() {
  const auth = await getAdminSession();
  if (!auth) {
    return {
      error: NextResponse.json(
        { success: false, error: 'Akses ditolak. Silakan login kembali.' },
        { status: 401 }
      ),
    };
  }
  if (!canManageUsers(auth.role)) {
    return {
      error: NextResponse.json(
        { success: false, error: 'Hanya Administrator yang dapat mengelola pengguna.' },
        { status: 403 }
      ),
    };
  }
  return { auth };
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { auth, error } = await guard();
    if (error) return error;

    const existing = await prisma.admin.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Pengguna tidak ditemukan.' },
        { status: 404 }
      );
    }

    const body = await req.json();
    const validation = adminUserUpdateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validasi gagal',
          details: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { nama, role, password } = validation.data;
    const currentRole = normalizeAdminRole(existing.role);

    // Cegah menghapus super_admin terakhir lewat perubahan role.
    if (role && currentRole === 'super_admin' && role !== 'super_admin') {
      const superCount = await prisma.admin.count();
      const all = await prisma.admin.findMany({ select: { role: true } });
      const superAdmins = all.filter((u) => normalizeAdminRole(u.role) === 'super_admin');
      if (superCount > 0 && superAdmins.length <= 1) {
        return NextResponse.json(
          { success: false, error: 'Minimal harus ada satu akun Administrator.' },
          { status: 400 }
        );
      }
    }

    const data: Record<string, any> = {};
    if (nama) data.nama = nama.trim();
    if (role) data.role = role;
    if (password) data.passwordHash = await bcrypt.hash(password, 12);

    const updated = await prisma.admin.update({
      where: { id: params.id },
      data,
      select: { id: true, nama: true, username: true, role: true, createdAt: true },
    });

    return NextResponse.json({
      success: true,
      message: 'Data pengguna berhasil diperbarui.',
      data: { ...updated, role: normalizeAdminRole(updated.role) },
    });
  } catch (error) {
    console.error('Error updating admin user:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui pengguna.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { auth, error } = await guard();
    if (error) return error;

    if (auth!.userId === params.id) {
      return NextResponse.json(
        { success: false, error: 'Tidak dapat menghapus akun yang sedang digunakan.' },
        { status: 400 }
      );
    }

    const existing = await prisma.admin.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Pengguna tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (normalizeAdminRole(existing.role) === 'super_admin') {
      const all = await prisma.admin.findMany({ select: { role: true } });
      const superAdmins = all.filter((u) => normalizeAdminRole(u.role) === 'super_admin');
      if (superAdmins.length <= 1) {
        return NextResponse.json(
          { success: false, error: 'Minimal harus ada satu akun Administrator.' },
          { status: 400 }
        );
      }
    }

    await prisma.admin.delete({ where: { id: params.id } });

    return NextResponse.json({
      success: true,
      message: 'Pengguna admin berhasil dihapus.',
    });
  } catch (error) {
    console.error('Error deleting admin user:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menghapus pengguna.' },
      { status: 500 }
    );
  }
}
