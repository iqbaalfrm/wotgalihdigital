import NegStaticPage from '@/components/neg/NegStaticPage';
import { negMetadata } from '@/lib/neg-pages';

export const metadata = negMetadata('home');

export default function HomePage() {
  return <NegStaticPage slug="home" />;
}
