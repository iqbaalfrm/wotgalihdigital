import type { Metadata } from 'next';
import NegStaticPage from '@/components/neg/NegStaticPage';
import { NEG_PAGE_KEYS, negMetadata } from '@/lib/neg-pages';

type Params = { slug: string[] };

export const dynamicParams = true;

export function generateStaticParams(): { slug: string[] }[] {
  return NEG_PAGE_KEYS.filter((key) => key !== 'home').map((key) => ({
    slug: key.split('/'),
  }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  return negMetadata(params.slug.join('/'));
}

export default function CatchAllPage({ params }: { params: Params }) {
  return <NegStaticPage slug={params.slug.join('/')} />;
}
