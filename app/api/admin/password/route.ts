import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import bcrypt from 'bcryptjs';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { changePasswordSchema } from '@/lib/validations';
import { rateLimit } from '@/lib/rate-limit';

const PASSWORD_LIMIT = 5;
const PASSWORD_WINDOW_MS = 15 * 60 * 1000;

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id as string | undefined;

    if (!session || !userId) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Silakan login kembali.' },
        { status: 401 }
      );
    }

    const limiter = rateLimit(
      `password:${userId}`,
      PASSWORD_LIMIT,
      PASSWORD_WINDOW_MS
    );

    if (!limiter.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Terlalu banyak percobaan perubahan password. Silakan coba lagi beberapa menit lagi.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limiter.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const validation = changePasswordSchema.safeParse(body);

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

    const admin = await prisma.admin.findUnique({ where: { id: userId } });

    if (!admin) {
      return NextResponse.json(
        { success: false, error: 'Akun admin tidak ditemukan.' },
        { status: 404 }
      );
    }

    const isValid = await bcrypt.compare(
      validation.data.currentPassword,
      admin.passwordHash
    );

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Password saat ini salah.' },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(validation.data.newPassword, 12);

    await prisma.admin.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return NextResponse.json({
      success: true,
      message:
        'Password berhasil diperbarui. Gunakan password baru pada login berikutnya.',
    });
  } catch (error) {
    console.error('Error changing password:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui password.' },
      { status: 500 }
    );
  }
}
