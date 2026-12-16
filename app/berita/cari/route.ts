import { NextResponse } from 'next/server';
import news from '@/lib/neg-news.json';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';

type NewsItem = {
  url: string;
  title: string;
  category: string;
  image: string;
};

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let query = '';
  try {
    const form = await request.formData();
    query = String(form.get('q') || '').trim();
  } catch {
    try {
      const body = (await request.json()) as { q?: string };
      query = String(body.q || '').trim();
    } catch {
      query = '';
    }
  }

  const q = query.toLowerCase();

  // Cari berita di database (hasil kelola admin) terlebih dahulu
  const dbRows = await safeQuery(
    prisma.berita.findMany({
      where: {
        status: 'published',
        ...(q
          ? {
              OR: [
                { judul: { contains: q, mode: 'insensitive' } },
                { ringkasan: { contains: q, mode: 'insensitive' } },
                { kategori: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: 20,
    }),
    [],
    'berita-cari'
  );

  if (dbRows.length > 0) {
    const items: NewsItem[] = dbRows.map((b) => ({
      url: `/berita/${b.slug}`,
      title: b.judul,
      category: b.kategori,
      image: b.gambarUrl || '/neg/theme/berita/01-musrenbangdes.webp',
    }));
    return NextResponse.json({
      status: 'success',
      total: items.length,
      items,
    });
  }

  // Fallback ke berita dummy statis jika database belum berisi
  const items = (news as NewsItem[]).filter((item) => {
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q)
    );
  });

  return NextResponse.json({
    status: 'success',
    total: items.length,
    items: items.slice(0, 20),
  });
}
