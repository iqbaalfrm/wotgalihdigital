import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  buildPengajuanWhere,
  getPengajuanPagination,
} from '@/lib/pengajuan-query';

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
    const whereClause = buildPengajuanWhere(searchParams);
    const { page, pageSize, sortKey, orderBy } =
      getPengajuanPagination(searchParams);

    const [pengajuanList, filteredCount] = await prisma.$transaction([
      prisma.pengajuan.findMany({
        where: whereClause,
        include: {
          riwayat: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.pengajuan.count({ where: whereClause }),
    ]);

    // Statistik global diambil dalam satu query agregasi.
    const groupedStatus = await prisma.pengajuan.groupBy({
      by: ['status'],
      orderBy: { status: 'asc' },
      _count: { _all: true },
    });

    const counts = groupedStatus.reduce<Record<string, number>>((acc, item) => {
      acc[item.status] = item._count._all;
      return acc;
    }, {});

    const totalCount = groupedStatus.reduce(
      (sum, item) => sum + item._count._all,
      0
    );

    return NextResponse.json({
      success: true,
      stats: {
        total: totalCount,
        diajukan: counts.diajukan ?? 0,
        diproses: counts.diproses ?? 0,
        disetujui: counts.disetujui ?? 0,
        ditolak: counts.ditolak ?? 0,
        selesai: counts.selesai ?? 0,
      },
      meta: {
        page,
        pageSize,
        total: filteredCount,
        totalPages: Math.max(1, Math.ceil(filteredCount / pageSize)),
        sort: sortKey,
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
