import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin-auth';
import { ROLE_OPTIONS, canManageUsers, normalizeAdminRole } from '@/lib/roles';
import { adminUserCreateSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const auth = await getAdminSession();
    if (!auth) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Silakan login kembali.' },
        { status: 401 }
      );
    }
    if (!canManageUsers(auth.role)) {
      return NextResponse.json(
        { success: false, error: 'Menu pengguna hanya untuk Administrator.' },
        { status: 403 }
      );
    }

    const users = await prisma.admin.findMany({
      orderBy: { createdAt: 'asc' },
      select: { id: true, nama: true, username: true, role: true, createdAt: true },
    });

    return NextResponse.json({
      success: true,
      roles: ROLE_OPTIONS,
      data: users.map((u) => ({ ...u, role: normalizeAdminRole(u.role) })),
    });
  } catch (error) {
    console.error('Error fetching admin users:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data pengguna.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getAdminSession();
    if (!auth) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Silakan login kembali.' },
        { status: 401 }
      );
    }
    if (!canManageUsers(auth.role)) {
      return NextResponse.json(
        { success: false, error: 'Hanya Administrator yang dapat menambah pengguna.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validation = adminUserCreateSchema.safeParse(body);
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
    const username = validation.data.username.trim().toLowerCase();

    const existing = await prisma.admin.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Username sudah digunakan.' },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.admin.create({
      data: {
        nama: nama.trim(),
        username,
        passwordHash,
        role,
      },
      select: { id: true, nama: true, username: true, role: true, createdAt: true },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Pengguna admin berhasil ditambahkan.',
        data: { ...user, role: normalizeAdminRole(user.role) },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating admin user:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menambah pengguna.' },
      { status: 500 }
    );
  }
}
