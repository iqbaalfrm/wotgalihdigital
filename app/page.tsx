import { NegPage } from '@/components/neg/NegPage';
import { getNegPage, negMetadata } from '@/lib/neg-pages';
import {
  applyBeritaToHome,
  applyPerangkatToHome,
  getPerangkatDesa,
  getPublishedBerita,
} from '@/lib/public-content';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const metadata = negMetadata('home');

export default async function HomePage() {
  const page = getNegPage('home');
  if (!page) notFound();
  const [berita, perangkat] = await Promise.all([
    getPublishedBerita(6),
    getPerangkatDesa(),
  ]);
  let html = applyBeritaToHome(page.content, berita);
  html = applyPerangkatToHome(html, perangkat);
  return <NegPage html={html} />;
}
