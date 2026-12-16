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
  const bentuk = (params.get('bentuk') || '').trim();
  const nomor = (params.get('nomor') || '').trim();
  const tahunRaw = (params.get('tahun') || '').trim();

  const where: Record<string, any> = {};
  if (bentuk) where.jenis = bentuk;
  if (nomor) where.nomor = { contains: nomor, mode: 'insensitive' };
  if (tahunRaw && /^\d{4}$/.test(tahunRaw)) where.tahun = Number(tahunRaw);
  if (search) {
    where.OR = [
      { judul: { contains: search, mode: 'insensitive' } },
      { nomor: { contains: search, mode: 'insensitive' } },
      { ringkasan: { contains: search, mode: 'insensitive' } },
      { jenis: { contains: search, mode: 'insensitive' } },
    ];
  }

  const result = await safeQuery(
    Promise.all([
      prisma.produkHukum.findMany({
        where,
        orderBy: [{ tahun: 'desc' }, { createdAt: 'desc' }],
        skip: start,
        take: length,
      }),
      prisma.produkHukum.count({ where }),
    ]),
    [[], 0] as [any[], number],
    'public-produk-hukum'
  );
  const [rows, total] = result;

  return NextResponse.json({
    draw,
    recordsTotal: total,
    recordsFiltered: total,
    data: rows.map((p) => ({
      ph_id: p.id,
      ph_no: p.nomor,
      ph_tahun: String(p.tahun),
      ph_perihal: p.judul,
      ph_cat: p.jenis,
      ph_file: p.fileUrl || '',
      ph_staff_id: '',
      ph_status: p.status === 'berlaku' ? 1 : 0,
      bentuk: p.jenis,
      title: null,
      kode_reg: '',
      ringkasan: p.ringkasan || '',
      tanggal_ditetapkan: p.tanggalDitetapkan,
    })),
  });
}
