import type { Metadata } from 'next';
import pagesRaw from './neg-pages.json';

export type NegPageData = {
  title: string;
  desc: string;
  bodyClass: string;
  content: string;
};

const pages = pagesRaw as unknown as Record<string, NegPageData>;

export const NEG_PAGE_KEYS = Object.keys(pages);

export function getNegPage(slug: string): NegPageData | undefined {
  return pages[slug];
}

export function hasNegPage(slug: string): boolean {
  return slug in pages;
}

export function negMetadata(slug: string, fallbackTitle = 'Desa wotgalih'): Metadata {
  const page = pages[slug];
  const title = page?.title || fallbackTitle;
  const description =
    page?.desc ||
    'Website resmi dan layanan digital Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal.';
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      siteName: 'Desa Wotgalih',
      locale: 'id_ID',
      type: 'website',
    },
  };
}
