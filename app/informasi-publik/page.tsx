import NegStaticPage from '@/components/neg/NegStaticPage';
import { negMetadata } from '@/lib/neg-pages';

export const metadata = negMetadata('informasi-publik');

export default function InformasiPublikPage() {
  return <NegStaticPage slug="informasi-publik" />;
}
