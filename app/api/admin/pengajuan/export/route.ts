import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { buildPengajuanWhere } from '@/lib/pengajuan-query';
import { getJenisSuratLabel } from '@/lib/surat-label';
import { canManagePengajuan, normalizeAdminRole } from '@/lib/roles';
import { escapeCsvValue } from '@/lib/csv';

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
    if (!canManagePengajuan(normalizeAdminRole((session.user as any)?.role))) {
      return NextResponse.json(
        { success: false, error: 'Export hanya dapat dilakukan Administrator atau Operator Pelayanan.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const whereClause = buildPengajuanWhere(searchParams);

    const rows = await prisma.pengajuan.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    });

    const header = [
      'Nomor Pengajuan',
      'Nama Pemohon',
      'NIK',
      'No. HP',
      'Alamat',
      'Jenis Surat',
      'Keperluan',
      'Status',
      'Jumlah Lampiran',
      'Dibuat',
      'Diperbarui',
    ];

    const lines = [header.map(escapeCsvValue).join(',')];

    for (const row of rows) {
      const jenisLabel = getJenisSuratLabel(row.jenisSurat);

      lines.push(
        [
          row.nomorPengajuan,
          row.nama,
          row.nik,
          row.noHp,
          row.alamat ?? '',
          jenisLabel,
          row.keperluan,
          row.status,
          row.lampiranUrls.length,
          row.createdAt.toISOString(),
          row.updatedAt.toISOString(),
        ]
          .map(escapeCsvValue)
          .join(',')
      );
    }

    const csv = `\uFEFF${lines.join('\r\n')}`;
    const filename = `pengajuan-wotgalih-${new Date().toISOString().slice(0, 10)}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Error exporting pengajuan:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengekspor data pengajuan' },
      { status: 500 }
    );
  }
}
