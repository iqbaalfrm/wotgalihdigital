import React from 'react';
import { notFound } from 'next/navigation';
import { getNegPage } from '@/lib/neg-pages';
import { NegPage } from './NegPage';

export function NegStaticPage({ slug }: { slug: string }) {
  const page = getNegPage(slug);
  if (!page) notFound();
  return <NegPage html={page.content} />;
}

export default NegStaticPage;
