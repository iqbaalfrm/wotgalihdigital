import NegStaticPage from '@/components/neg/NegStaticPage';
import { negMetadata } from '@/lib/neg-pages';

export const metadata = negMetadata('berita/semua');

export default function BeritaPage() {
  return <NegStaticPage slug="berita/semua" />;
}
