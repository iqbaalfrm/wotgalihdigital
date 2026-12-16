import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getClientIp, rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const ip = getClientIp(req);
    const limiter = rateLimit(`search:${ip}`, 30, 60 * 1000);

    if (!limiter.success) {
      return NextResponse.json(
        { success: false, error: 'Terlalu banyak pencarian. Coba lagi sebentar.' },
        { status: 429 }
      );
    }

    const q = new URL(req.url).searchParams.get('q')?.trim() || '';

    if (q.length < 2) {
      return NextResponse.json({ success: true, groups: [] });
    }

    const [berita, agenda, produkHukum, informasi, layanan] =
      await Promise.all([
        prisma.berita.findMany({
          where: {
            status: 'published',
            OR: [
              { judul: { contains: q, mode: 'insensitive' } },
              { ringkasan: { contains: q, mode: 'insensitive' } },
            ],
          },
          select: { slug: true, judul: true, kategori: true },
          take: 5,
        }),
        prisma.agenda.findMany({
          where: {
            OR: [
              { judul: { contains: q, mode: 'insensitive' } },
              { deskripsi: { contains: q, mode: 'insensitive' } },
            ],
          },
          select: { id: true, judul: true, kategori: true },
          take: 5,
        }),
        prisma.produkHukum.findMany({
          where: {
            OR: [
              { judul: { contains: q, mode: 'insensitive' } },
              { nomor: { contains: q, mode: 'insensitive' } },
              { ringkasan: { contains: q, mode: 'insensitive' } },
            ],
          },
          select: { id: true, slug: true, judul: true, jenis: true },
          take: 5,
        }),
        prisma.informasiPublik.findMany({
          where: {
            OR: [
              { judul: { contains: q, mode: 'insensitive' } },
              { ringkasan: { contains: q, mode: 'insensitive' } },
            ],
          },
          select: { slug: true, judul: true, kategori: true },
          take: 5,
        }),
        prisma.layananSurat.findMany({
          where: {
            aktif: true,
            OR: [
              { nama: { contains: q, mode: 'insensitive' } },
              { deskripsi: { contains: q, mode: 'insensitive' } },
            ],
          },
          select: { kode: true, nama: true, kategori: true },
          take: 5,
        }),
      ]);

    const groups = [
      {
        label: 'Layanan Surat',
        items: layanan.map((item) => ({
          title: item.nama,
          subtitle: item.kategori,
          href: '/layanan-surat?jenis=' + encodeURIComponent(item.kode),
        })),
      },
      {
        label: 'Berita',
        items: berita.map((item) => ({
          title: item.judul,
          subtitle: item.kategori,
          href: `/berita/${item.slug}`,
        })),
      },
      {
        label: 'Agenda',
        items: agenda.map((item) => ({
          title: item.judul,
          subtitle: item.kategori,
          href: '/agenda',
        })),
      },
      {
        label: 'Produk Hukum',
        items: produkHukum.map((item) => ({
          title: item.judul,
          subtitle: item.jenis,
          href: '/produk-hukum',
        })),
      },
      {
        label: 'Informasi Publik',
        items: informasi.map((item) => ({
          title: item.judul,
          subtitle: item.kategori,
          href: `/informasi-publik/${item.slug}`,
        })),
      },
    ].filter((group) => group.items.length > 0);

    return NextResponse.json({ success: true, groups });
  } catch (error) {
    console.error('Error searching:', error);
    return NextResponse.json({
      success: true,
      degraded: true,
      groups: [],
    });
  }
}
