import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Download } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatDateId } from '@/lib/content';
import { safeQuery } from '@/lib/safe-query';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const item = await safeQuery(
    prisma.informasiPublik.findUnique({ where: { slug: params.slug } }),
    null,
    'informasi-detail-metadata'
  );

  if (!item) {
    notFound();
  }

  return {
    title: item.judul,
    description: item.ringkasan,
    alternates: { canonical: `/informasi-publik/${item.slug}` },
  };
}

export default async function InformasiPublikDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const item = await safeQuery(
    prisma.informasiPublik.findUnique({ where: { slug: params.slug } }),
    null,
    'informasi-detail'
  );

  if (!item) {
    notFound();
  }

  const paragraphs = item.konten
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-4xl px-4 pb-16 pt-32 sm:px-6 lg:px-8">
      <Link
        href="/informasi-publik"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ocean-mid transition-colors hover:text-ochre"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke informasi publik
      </Link>

      <header className="mt-8 border-b border-ocean-mid/10 pb-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ochre">
          {item.kategori}
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-ocean-dark sm:text-4xl">
          {item.judul}
        </h1>
        <p className="mt-3 text-sm text-ocean-mid">
          {formatDateId(item.publishedAt || item.createdAt)}
        </p>
      </header>

      <p className="mt-8 text-sm font-medium italic leading-relaxed text-ocean-mid">
        {item.ringkasan}
      </p>

      <div className="mt-6 space-y-4 text-sm leading-8 text-ocean-dark sm:text-base">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {item.fileUrl && (
        <a
          href={item.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Unduh dokumen
        </a>
      )}
    </article>
  );
}
