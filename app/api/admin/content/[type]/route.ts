import { NextResponse } from 'next/server';
import { getContentConfig, isContentType } from '@/lib/content-config';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageKonten } from '@/lib/roles';
import {
  ensureUniqueSlug,
  getContentModel,
  getContentOrderBy,
  getContentSchema,
  hasSlug,
  prepareContentData,
} from '@/lib/content-server';

export const dynamic = 'force-dynamic';

function getSearchFields(type: string): string[] {
  if (type === 'agenda') return ['judul', 'deskripsi', 'lokasi'];
  if (type === 'produk-hukum') return ['judul', 'nomor', 'ringkasan'];
  return ['judul', 'ringkasan', 'konten', 'penulis'];
}

export async function GET(
  req: Request,
  { params }: { params: { type: string } }
) {
  try {
    const auth = await getAdminSession();
    if (!auth) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak.' },
        { status: 401 }
      );
    }
    if (!canManageKonten(auth.role)) {
      return NextResponse.json(
        { success: false, error: 'Konten hanya dapat dikelola Administrator atau Editor Konten.' },
        { status: 403 }
      );
    }

    if (!isContentType(params.type)) {
      return NextResponse.json(
        { success: false, error: 'Tipe konten tidak dikenal.' },
        { status: 404 }
      );
    }

    const model = getContentModel(params.type);
    const q = new URL(req.url).searchParams.get('q')?.trim();
    const where = q
      ? {
          OR: getSearchFields(params.type).map((field) => ({
            [field]: { contains: q, mode: 'insensitive' },
          })),
        }
      : {};

    const data = await model.findMany({
      where,
      orderBy: getContentOrderBy(params.type),
      take: 100,
    });

    return NextResponse.json({
      success: true,
      config: getContentConfig(params.type),
      data,
    });
  } catch (error) {
    console.error('Error fetching content:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data konten.' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: { type: string } }
) {
  try {
    const auth = await getAdminSession();
    if (!auth) {
      return NextResponse.json(
        { success: false, error: 'Akses ditolak.' },
        { status: 401 }
      );
    }
    if (!canManageKonten(auth.role)) {
      return NextResponse.json(
        { success: false, error: 'Konten hanya dapat dikelola Administrator atau Editor Konten.' },
        { status: 403 }
      );
    }

    if (!isContentType(params.type)) {
      return NextResponse.json(
        { success: false, error: 'Tipe konten tidak dikenal.' },
        { status: 404 }
      );
    }

    const body = await req.json();
    const validation = getContentSchema(params.type).safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validasi gagal.',
          details: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const raw = { ...validation.data } as Record<string, any>;
    const model = getContentModel(params.type);
    const prepared = prepareContentData(params.type, raw);

    if (hasSlug(params.type)) {
      prepared.slug = await ensureUniqueSlug(
        params.type,
        raw.slug?.trim() ? raw.slug : raw.judul
      );
    }

    const data = await model.create({ data: prepared });

    return NextResponse.json(
      { success: true, message: 'Konten berhasil dibuat.', data },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating content:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal membuat konten.' },
      { status: 500 }
    );
  }
}
