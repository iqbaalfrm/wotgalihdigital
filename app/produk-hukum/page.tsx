import NegStaticPage from '@/components/neg/NegStaticPage';
import { negMetadata } from '@/lib/neg-pages';

export const metadata = negMetadata('produk-hukum');

export default function ProdukHukumPage() {
  return <NegStaticPage slug="produk-hukum" />;
}
