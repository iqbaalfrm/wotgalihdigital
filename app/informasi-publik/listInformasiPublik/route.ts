import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';

export const dynamic = 'force-dynamic';

async function readParams(req: Request): Promise<URLSearchParams> {
  if (req.method === 'GET') return new URL(req.url).searchParams;
  try {
    const text = await req.text();
    if (text.trim().startsWith('{')) {
      const obj = JSON.parse(text) as Record<string, any>;
      const params = new URLSearchParams();
      const walk = (o: Record<string, any>, prefix = '') => {
        for (const [k, v] of Object.entries(o)) {
          const key = prefix ? `${prefix}[${k}]` : k;
          if (v && typeof v === 'object') walk(v, key);
          else params.append(key, String(v ?? ''));
        }
      };
      walk(obj);
      return params;
    }
    return new URLSearchParams(text);
  } catch {
    return new URLSearchParams();
  }
}

export async function POST(req: Request) {
  return handle(req);
}
export async function GET(req: Request) {
  return handle(req);
}

async function handle(req: Request) {
  const params = await readParams(req);
  const draw = params.get('draw') || '1';
  const start = Math.max(0, Number(params.get('start') || 0));
  const length = Math.max(1, Math.min(100, Number(params.get('length') || 10)));
  const search = (params.get('search[value]') || '').trim();
  const jenis = (params.get('jenis') || '').trim();
  const tahunRaw = (params.get('tahun') || '').trim();

  const where: Record<string, any> = {};
  if (jenis) where.kategori = jenis;
  if (tahunRaw && /^\d{4}$/.test(tahunRaw)) {
    const y = Number(tahunRaw);
    where.OR = [
      { publishedAt: { gte: new Date(`${y}-01-01T00:00:00+07:00`), lt: new Date(`${y + 1}-01-01T00:00:00+07:00`) } },
      { AND: [{ publishedAt: null }, { createdAt: { gte: new Date(`${y}-01-01T00:00:00+07:00`), lt: new Date(`${y + 1}-01-01T00:00:00+07:00`) } }] },
    ];
  }
  if (search) {
    const searchOr = [
      { judul: { contains: search, mode: 'insensitive' } },
      { ringkasan: { contains: search, mode: 'insensitive' } },
      { kategori: { contains: search, mode: 'insensitive' } },
      { konten: { contains: search, mode: 'insensitive' } },
    ];
    if (where.OR) where.AND = [{ OR: where.OR }, { OR: searchOr }];
    else where.OR = searchOr;
  }

  const result = await safeQuery(
    Promise.all([
      prisma.informasiPublik.findMany({
        where,
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: start,
        take: length,
      }),
      prisma.informasiPublik.count({ where }),
    ]),
    [[], 0] as [any[], number],
    'public-informasi-publik'
  );
  const [rows, total] = result;

  return NextResponse.json({
    draw,
    recordsTotal: total,
    recordsFiltered: total,
    data: rows.map((p) => {
      const date = p.publishedAt || p.createdAt;
      return {
        ip_id: p.id,
        ip_nama: p.judul,
        ip_slug: p.slug,
        ip_ringkasan: p.ringkasan,
        ip_cat: p.kategori,
        kat_ip_title: p.kategori,
        ip_unit: 'Pemerintah Desa Wotgalih',
        ip_tahun: String(date ? date.getFullYear() : ''),
        ip_bentuk: p.fileUrl ? 'PDF' : 'Dokumen',
        ip_retensi: 'Sesuai ketentuan kearsipan',
        ip_file: p.fileUrl || '',
        ip_status: 1,
        ip_created_at: p.createdAt,
        ip_updated_at: p.updatedAt,
      };
    }),
  });
}
