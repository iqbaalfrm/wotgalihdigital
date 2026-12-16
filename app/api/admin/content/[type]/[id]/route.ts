import { NextResponse } from 'next/server';
import { isContentType } from '@/lib/content-config';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageKonten } from '@/lib/roles';
import {
  ensureUniqueSlug,
  getContentModel,
  getContentSchema,
  hasSlug,
  prepareContentData,
} from '@/lib/content-server';

export const dynamic = 'force-dynamic';

function unauthorized() {
  return NextResponse.json(
    { success: false, error: 'Akses ditolak.' },
    { status: 401 }
  );
}

export async function GET(
  req: Request,
  { params }: { params: { type: string; id: string } }
) {
  try {
    const auth = await getAdminSession();
    if (!auth) return unauthorized();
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

    const data = await getContentModel(params.type).findUnique({
      where: { id: params.id },
    });

    if (!data) {
      return NextResponse.json(
        { success: false, error: 'Konten tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching content detail:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil detail konten.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { type: string; id: string } }
) {
  try {
    const auth = await getAdminSession();
    if (!auth) return unauthorized();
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
    const existing = await model.findUnique({ where: { id: params.id } });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Konten tidak ditemukan.' },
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
    const prepared = prepareContentData(params.type, raw);

    if (hasSlug(params.type)) {
      const nextSlug = raw.slug?.trim()
        ? await ensureUniqueSlug(params.type, raw.slug, params.id)
        : existing.slug;
      prepared.slug = nextSlug;
    }

    const data = await model.update({
      where: { id: params.id },
      data: prepared,
    });

    return NextResponse.json({
      success: true,
      message: 'Konten berhasil diperbarui.',
      data,
    });
  } catch (error) {
    console.error('Error updating content:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui konten.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { type: string; id: string } }
) {
  try {
    const auth = await getAdminSession();
    if (!auth) return unauthorized();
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

    await getContentModel(params.type).delete({ where: { id: params.id } });

    return NextResponse.json({
      success: true,
      message: 'Konten berhasil dihapus.',
    });
  } catch (error) {
    console.error('Error deleting content:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menghapus konten.' },
      { status: 500 }
    );
  }
}
