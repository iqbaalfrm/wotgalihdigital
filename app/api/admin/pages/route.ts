import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageKonten } from '@/lib/roles';
import { EDITABLE_PAGES } from '@/lib/page-content';
import { getNegPage } from '@/lib/neg-pages';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await getAdminSession();
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 401 });
  }
  if (!canManageKonten(auth.role)) {
    return NextResponse.json(
      { success: false, error: 'Halaman hanya dapat dikelola Administrator atau Editor Konten.' },
      { status: 403 }
    );
  }

  const overrides = await prisma.halamanStatis.findMany({
    select: { slug: true, status: true, updatedAt: true, updatedBy: true },
  });
  const map = new Map(overrides.map((o) => [o.slug, o]));

  const data = EDITABLE_PAGES.map((def) => {
    const page = getNegPage(def.slug);
    const override = map.get(def.slug);
    return {
      ...def,
      judul: page?.title || def.label,
      hasOverride: Boolean(override),
      status: override?.status || 'default',
      updatedAt: override?.updatedAt || null,
      updatedBy: override?.updatedBy || null,
      available: Boolean(page),
    };
  });

  return NextResponse.json({ success: true, data });
}
