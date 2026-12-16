import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isStorageConfigured } from '@/lib/supabase-storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [admin, berita, agenda, produkHukum, informasiPublik, layananSurat, pengajuan, perangkatDesa] =
      await Promise.all([
        prisma.admin.count(),
        prisma.berita.count(),
        prisma.agenda.count(),
        prisma.produkHukum.count(),
        prisma.informasiPublik.count(),
        prisma.layananSurat.count(),
        prisma.pengajuan.count(),
        prisma.perangkatDesa.count(),
      ]);

    return NextResponse.json({
      success: true,
      database: 'connected',
      storageConfigured: isStorageConfigured(),
      counts: {
        admin,
        berita,
        agenda,
        produkHukum,
        informasiPublik,
        layananSurat,
        pengajuan,
        perangkatDesa,
      },
    });
  } catch (error: any) {
    const message = String(error?.message || 'Database error').replace(
      /postgres(?:ql)?:\/\/[^\s"']+/gi,
      'postgresql://***'
    );
    return NextResponse.json(
      { success: false, database: 'error', error: message.slice(0, 400) },
      { status: 500 }
    );
  }
}
