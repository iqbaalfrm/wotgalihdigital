import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pengajuanSchema } from '@/lib/validations';
import { withUniqueNomorPengajuan } from '@/lib/number-generator';
import { getClientIp, rateLimit } from '@/lib/rate-limit';

const SUBMIT_LIMIT = 5;
const SUBMIT_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limiter = rateLimit(`pengajuan:${ip}`, SUBMIT_LIMIT, SUBMIT_WINDOW_MS);

    if (!limiter.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Terlalu banyak pengajuan dari perangkat ini. Silakan coba lagi beberapa menit lagi.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limiter.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();

    // Validasi form data
    const validationResult = pengajuanSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validasi gagal',
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { nama, nik, noHp, alamat, jenisSurat, keperluan, lampiranUrls } =
      validationResult.data;

    // Generate nomor WGL-YYYY-XXXX dengan retry bila terjadi benturan nomor.
    const pengajuan = await withUniqueNomorPengajuan((nomorPengajuan) =>
      prisma.pengajuan.create({
        data: {
          nomorPengajuan,
          nama,
          nik,
          noHp,
          alamat: alamat || null,
          jenisSurat,
          keperluan,
          lampiranUrls: lampiranUrls || [],
          status: 'diajukan',
          riwayat: {
            create: {
              status: 'diajukan',
              catatan: 'Permohonan berhasil dibuat oleh warga secara online',
            },
          },
        },
        include: {
          riwayat: true,
        },
      })
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Pengajuan surat berhasil dikirim',
        nomorPengajuan: pengajuan.nomorPengajuan,
        data: {
          id: pengajuan.id,
          nomorPengajuan: pengajuan.nomorPengajuan,
          nama: pengajuan.nama,
          jenisSurat: pengajuan.jenisSurat,
          createdAt: pengajuan.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error submitting pengajuan:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Terjadi kesalahan pada server. Silakan coba lagi.',
      },
      { status: 500 }
    );
  }
}
