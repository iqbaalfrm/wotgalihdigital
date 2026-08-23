import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Silakan login sebagai perangkat desa.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;
    const jenis = searchParams.get('jenis') || undefined;
    const search = searchParams.get('search') || undefined;

    const whereClause: any = {};

    if (status && status !== 'all') {
      whereClause.status = status;
    }

    if (jenis && jenis !== 'all') {
      whereClause.jenisSurat = jenis;
    }

    if (search) {
      whereClause.OR = [
        { nama: { contains: search } },
        { nomorPengajuan: { contains: search } },
        { nik: { contains: search } },
      ];
    }

    const pengajuanList = await prisma.pengajuan.findMany({
      where: whereClause,
      include: {
        riwayat: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Count statistics
    const totalCount = await prisma.pengajuan.count();
    const countDiajukan = await prisma.pengajuan.count({ where: { status: 'diajukan' } });
    const countDiproses = await prisma.pengajuan.count({ where: { status: 'diproses' } });
    const countDisetujui = await prisma.pengajuan.count({ where: { status: 'disetujui' } });
    const countDitolak = await prisma.pengajuan.count({ where: { status: 'ditolak' } });
    const countSelesai = await prisma.pengajuan.count({ where: { status: 'selesai' } });

    return NextResponse.json({
      success: true,
      stats: {
        total: totalCount,
        diajukan: countDiajukan,
        diproses: countDiproses,
        disetujui: countDisetujui,
        ditolak: countDitolak,
        selesai: countSelesai,
      },
      data: pengajuanList,
    });
  } catch (error: any) {
    console.error('Error fetching admin pengajuan:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data pengajuan' },
      { status: 500 }
    );
  }
}
