import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateStatusSchema } from '@/lib/validations';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak' },
        { status: 401 }
      );
    }

    const pengajuan = await prisma.pengajuan.findUnique({
      where: { id: params.id },
      include: {
        riwayat: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!pengajuan) {
      return NextResponse.json(
        { success: false, error: 'Data pengajuan tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: pengajuan,
    });
  } catch (error: any) {
    console.error('Error fetching pengajuan detail:', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak. Sesi telah berakhir.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const validation = updateStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Status yang dipilih tidak valid' },
        { status: 400 }
      );
    }

    const { status: newStatus, catatan } = validation.data;
    const adminName = session.user?.name || 'Perangkat Desa';

    // Pastikan pengajuan ada
    const existing = await prisma.pengajuan.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Pengajuan tidak ditemukan' },
        { status: 404 }
      );
    }

    // Update status dan buat entri riwayat baru
    const updated = await prisma.pengajuan.update({
      where: { id: params.id },
      data: {
        status: newStatus,
        riwayat: {
          create: {
            status: newStatus,
            catatan: catatan || `Status diubah menjadi ${newStatus} oleh ${adminName}`,
            diprosesOleh: adminName,
          },
        },
      },
      include: {
        riwayat: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Status berhasil diperbarui menjadi ${newStatus}`,
      data: updated,
    });
  } catch (error: any) {
    console.error('Error updating pengajuan status:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui status pengajuan' },
      { status: 500 }
    );
  }
}
