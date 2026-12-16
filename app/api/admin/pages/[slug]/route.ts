import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageKonten } from '@/lib/roles';
import { getEditablePageDef } from '@/lib/page-content';
import { getNegPage } from '@/lib/neg-pages';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const pageSchema = z.object({
  judul: z.string().min(3, { message: 'Judul minimal 3 karakter' }),
  deskripsi: z.string().max(500).optional().or(z.literal('')),
  konten: z.string().min(10, { message: 'Konten HTML minimal 10 karakter' }),
  status: z.enum(['published', 'draft']),
});

async function guard() {
  const auth = await getAdminSession();
  if (!auth) {
    return { error: NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 401 }) };
  }
  if (!canManageKonten(auth.role)) {
    return {
      error: NextResponse.json(
        { success: false, error: 'Halaman hanya dapat dikelola Administrator atau Editor Konten.' },
        { status: 403 }
      ),
    };
  }
  return { auth };
}

export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const { error } = await guard();
  if (error) return error;
  const def = getEditablePageDef(params.slug);
  const page = getNegPage(params.slug);
  if (!def || !page) {
    return NextResponse.json({ success: false, error: 'Halaman tidak dikenal.' }, { status: 404 });
  }
  const override = await prisma.halamanStatis.findUnique({ where: { slug: params.slug } });
  return NextResponse.json({
    success: true,
    data: {
      slug: def.slug,
      label: def.label,
      group: def.group,
      description: def.description,
      judul: override?.judul || page.title,
      deskripsi: override?.deskripsi || page.desc || '',
      konten: override?.konten || page.content,
      status: override?.status || 'published',
      isOverride: Boolean(override),
      updatedAt: override?.updatedAt || null,
      updatedBy: override?.updatedBy || null,
    },
  });
}

export async function PUT(req: Request, { params }: { params: { slug: string } }) {
  const { error, auth } = await guard();
  if (error) return error;
  const def = getEditablePageDef(params.slug);
  const page = getNegPage(params.slug);
  if (!def || !page) {
    return NextResponse.json({ success: false, error: 'Halaman tidak dikenal.' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const validation = pageSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validasi gagal',
          details: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    const { judul, deskripsi, konten, status } = validation.data;
    const row = await prisma.halamanStatis.upsert({
      where: { slug: params.slug },
      update: {
        judul: judul.trim(),
        deskripsi: deskripsi?.trim() || null,
        konten,
        status,
        updatedBy: auth?.nama,
      },
      create: {
        slug: params.slug,
        judul: judul.trim(),
        deskripsi: deskripsi?.trim() || null,
        konten,
        status,
        updatedBy: auth?.nama,
      },
    });
    return NextResponse.json({
      success: true,
      message: 'Halaman berhasil disimpan dan tampil di website.',
      data: {
        slug: row.slug,
        judul: row.judul,
        deskripsi: row.deskripsi || '',
        konten: row.konten,
        status: row.status,
        isOverride: true,
        updatedAt: row.updatedAt,
        updatedBy: row.updatedBy,
      },
    });
  } catch (err) {
    console.error('Error saving page:', err);
    return NextResponse.json({ success: false, error: 'Gagal menyimpan halaman.' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { slug: string } }) {
  const { error } = await guard();
  if (error) return error;
  const def = getEditablePageDef(params.slug);
  if (!def) {
    return NextResponse.json({ success: false, error: 'Halaman tidak dikenal.' }, { status: 404 });
  }
  await prisma.halamanStatis.deleteMany({ where: { slug: params.slug } });
  return NextResponse.json({
    success: true,
    message: 'Halaman dikembalikan ke konten bawaan.',
  });
}
