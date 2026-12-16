import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getClientIp, rateLimit } from '@/lib/rate-limit';

const CHECK_LIMIT = 20;
const CHECK_WINDOW_MS = 10 * 60 * 1000;

export async function GET(
  req: Request,
  { params }: { params: { nomor: string } }
) {
  try {
    const ip = getClientIp(req);
    const limiter = rateLimit(`cek-status:${ip}`, CHECK_LIMIT, CHECK_WINDOW_MS);

    if (!limiter.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Terlalu banyak percobaan pengecekan. Silakan coba lagi beberapa menit lagi.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limiter.retryAfterSeconds) },
        }
      );
    }

    const nomorPengajuan = params.nomor.trim().toUpperCase();

    if (!nomorPengajuan) {
      return NextResponse.json(
        { success: false, error: 'Nomor pengajuan wajib diisi' },
        { status: 400 }
      );
    }

    const verifikasi = (new URL(req.url).searchParams.get('verifikasi') || '')
      .replace(/\D/g, '');

    if (verifikasi.length !== 4 && verifikasi.length !== 6) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Masukkan 6 digit terakhir NIK atau 4 digit terakhir nomor HP untuk verifikasi.',
        },
        { status: 400 }
      );
    }

    const pengajuan = await prisma.pengajuan.findUnique({
      where: { nomorPengajuan },
      include: {
        riwayat: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!pengajuan) {
      return NextResponse.json(
        {
          success: false,
          error: `Data pengajuan dengan nomor ${nomorPengajuan} tidak ditemukan`,
        },
        { status: 404 }
      );
    }

    const nikDigits = pengajuan.nik.replace(/\D/g, '');
    const hpDigits = pengajuan.noHp.replace(/\D/g, '');
    const isNikMatch = verifikasi.length === 6 && nikDigits.endsWith(verifikasi);
    const isHpMatch = verifikasi.length === 4 && hpDigits.endsWith(verifikasi);

    if (!isNikMatch && !isHpMatch) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Verifikasi tidak cocok. Periksa kembali 6 digit terakhir NIK atau 4 digit terakhir nomor HP Anda.',
        },
        { status: 403 }
      );
    }

    // Return public safe view: data pribadi disensor dan nama petugas tidak diekspos.
    return NextResponse.json({
      success: true,
      data: {
        id: pengajuan.id,
        nomorPengajuan: pengajuan.nomorPengajuan,
        nama: pengajuan.nama,
        // Sensor NIK untuk keamanan privasi publik: 332801xxxxxx0001
        nikSensored:
          pengajuan.nik.length === 16
            ? `${pengajuan.nik.slice(0, 6)}******${pengajuan.nik.slice(12)}`
            : pengajuan.nik,
        jenisSurat: pengajuan.jenisSurat,
        keperluan: pengajuan.keperluan,
        status: pengajuan.status,
        createdAt: pengajuan.createdAt,
        updatedAt: pengajuan.updatedAt,
        riwayat: pengajuan.riwayat.map((item) => ({
          id: item.id,
          status: item.status,
          catatan: item.catatan,
          createdAt: item.createdAt,
        })),
      },
    });
  } catch (error: any) {
    console.error('Error checking status:', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan internal server' },
      { status: 500 }
    );
  }
}
