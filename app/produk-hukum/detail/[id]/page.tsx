import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';
import { formatDateId } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const item = await safeQuery(
    prisma.produkHukum.findUnique({ where: { id: params.id } }),
    null,
    'produk-hukum-detail-meta'
  );
  return {
    title: item ? item.judul : 'Produk Hukum',
    description: item?.ringkasan || 'Produk hukum Desa Wotgalih.',
  };
}

export default async function ProdukHukumDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const item = await safeQuery(
    prisma.produkHukum.findUnique({ where: { id: params.id } }),
    null,
    'produk-hukum-detail'
  );
  if (!item) notFound();

  return (
    <div className="ps-page">
      <div className="main-container" style={{ maxWidth: 860 }}>
        <nav className="ps-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <Link href="/produk-hukum">Produk Hukum</Link>
          <span aria-hidden="true">/</span>
          <span>{item.judul}</span>
        </nav>
        <article className="ps-head" style={{ flexDirection: 'column', gap: 10 }}>
          <p className="ps-eyebrow">{item.jenis} · {item.status === 'berlaku' ? 'Berlaku' : 'Dicabut'}</p>
          <h1>{item.judul}</h1>
          <p className="ps-desc">
            Nomor {item.nomor} Tahun {item.tahun}
            {item.tanggalDitetapkan
              ? ` · Ditetapkan ${formatDateId(item.tanggalDitetapkan)}`
              : ''}
          </p>
          {item.ringkasan ? (
            <p className="ps-desc">{item.ringkasan}</p>
          ) : null}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
            {item.fileUrl ? (
              <a
                href={item.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ps-btn ps-btn-primary"
              >
                Unduh Dokumen
              </a>
            ) : null}
            <Link href="/produk-hukum" className="ps-btn ps-btn-outline">
              Kembali ke Produk Hukum
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
