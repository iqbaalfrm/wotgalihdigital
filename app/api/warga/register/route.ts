import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { wargaRegisterSchema } from '@/lib/validations';
import { getClientIp, rateLimit } from '@/lib/rate-limit';

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limiter = rateLimit(`warga-register:${ip}`, 5, 15 * 60 * 1000);

    if (!limiter.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Terlalu banyak pendaftaran. Coba lagi beberapa menit lagi.',
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const validation = wargaRegisterSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validasi gagal.',
          details: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { nik, nama, noHp, alamat, password } = validation.data;

    const existing = await prisma.warga.findUnique({ where: { nik } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'NIK sudah terdaftar. Silakan masuk.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const warga = await prisma.warga.create({
      data: {
        nik,
        nama,
        noHp,
        alamat: alamat?.trim() || null,
        passwordHash,
      },
    });

    // Hubungkan pengajuan lama dengan NIK yang sama ke akun baru.
    await prisma.pengajuan.updateMany({
      where: { nik, wargaId: null },
      data: { wargaId: warga.id },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Akun warga berhasil dibuat. Silakan masuk.',
        data: { id: warga.id, nama: warga.nama, nik: warga.nik },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error registering warga:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal membuat akun warga.' },
      { status: 500 }
    );
  }
}
