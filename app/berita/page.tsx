import { NegPage } from '@/components/neg/NegPage';
import { getNegPage, negMetadata } from '@/lib/neg-pages';
import { applyBeritaToListing, getPublishedBerita } from '@/lib/public-content';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const metadata = negMetadata('berita/semua');

export default async function BeritaPage() {
  const page = getNegPage('berita/semua');
  if (!page) notFound();
  const berita = await getPublishedBerita(12);
  const html = applyBeritaToListing(page.content, berita);
  return <NegPage html={html} />;
}
