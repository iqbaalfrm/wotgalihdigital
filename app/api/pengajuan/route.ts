import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pengajuanSchema } from '@/lib/validations';
import { generateNomorPengajuan } from '@/lib/number-generator';

export async function POST(req: Request) {
  try {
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

    const { nama, nik, noHp, alamat, jenisSurat, keperluan } = validationResult.data;

    // Generate Nomor Pengajuan WGL-YYYY-XXXX
    const nomorPengajuan = await generateNomorPengajuan();

    // Simpan ke database dengan entri riwayat pertama
    const pengajuan = await prisma.pengajuan.create({
      data: {
        nomorPengajuan,
        nama,
        nik,
        noHp,
        alamat: alamat || null,
        jenisSurat,
        keperluan,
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
    });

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
