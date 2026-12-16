import NegStaticPage from '@/components/neg/NegStaticPage';
import { negMetadata } from '@/lib/neg-pages';

export const metadata = negMetadata('agenda');

export default function AgendaPage() {
  return <NegStaticPage slug="agenda" />;
}
