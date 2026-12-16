import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NegPage } from '@/components/neg/NegPage';
import { getNegPage, negMetadata } from '@/lib/neg-pages';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';
import { isEditablePageSlug } from '@/lib/page-content';

type Params = { slug: string[] };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const key = params.slug.join('/');
  if (isEditablePageSlug(key)) {
    const override = await safeQuery(
      prisma.halamanStatis.findUnique({ where: { slug: key } }),
      null,
      'halaman-meta'
    );
    if (override && override.status === 'published') {
      return {
        title: { absolute: override.judul },
        description: override.deskripsi || undefined,
      };
    }
  }
  return negMetadata(key);
}

export default async function CatchAllPage({ params }: { params: Params }) {
  const key = params.slug.join('/');
  const page = getNegPage(key);
  if (!page) notFound();

  if (isEditablePageSlug(key)) {
    const override = await safeQuery(
      prisma.halamanStatis.findUnique({ where: { slug: key } }),
      null,
      'halaman-konten'
    );
    if (override && override.status === 'published' && override.konten.trim()) {
      return <NegPage html={override.konten} />;
    }
  }

  return <NegPage html={page.content} />;
}
