import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NegPage } from '@/components/neg/NegPage';
import { getNegPage } from '@/lib/neg-pages';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Peta Spasial Desa',
  robots: { index: false, follow: false },
};

export default function PetaEmbedPage() {
  const page = getNegPage('peta-spasial');
  if (!page) notFound();
  return <NegPage html={page.content} />;
}
