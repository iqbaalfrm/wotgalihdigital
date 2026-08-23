import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: Request,
  { params }: { params: { nomor: string } }
) {
  try {
    const nomorPengajuan = params.nomor.trim().toUpperCase();

    if (!nomorPengajuan) {
      return NextResponse.json(
        { success: false, error: 'Nomor pengajuan wajib diisi' },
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

    // Return public safe view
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
        riwayat: pengajuan.riwayat,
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
