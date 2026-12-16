import { notFound } from 'next/navigation';
import { getNegPage, negMetadata } from '@/lib/neg-pages';
import { LayananSuratPage } from '@/components/neg/LayananSuratPage';

export const metadata = negMetadata('layanan-surat');

export default function LayananSuratRoute() {
  const page = getNegPage('layanan-surat');
  if (!page) notFound();
  return <LayananSuratPage html={page.content} />;
}
