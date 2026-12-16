import { NegPage } from '@/components/neg/NegPage';
import { getNegPage, negMetadata } from '@/lib/neg-pages';
import { applyBeritaToHome, getPublishedBerita } from '@/lib/public-content';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const metadata = negMetadata('home');

export default async function HomePage() {
  const page = getNegPage('home');
  if (!page) notFound();
  const berita = await getPublishedBerita(6);
  const html = applyBeritaToHome(page.content, berita);
  return <NegPage html={html} />;
}
