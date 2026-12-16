import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getNegPage } from '@/lib/neg-pages';
import { SURAT_LIST, getSuratById } from '@/lib/surat-forms';
import { LayananSuratPage } from '@/components/neg/LayananSuratPage';

type Params = { id: string; slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return SURAT_LIST.map((surat) => ({
    id: String(surat.id),
    slug: surat.detailUrl.split('/').pop() as string,
  }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const surat = getSuratById(Number(params.id));
  return {
    title: surat ? `Prosedur ${surat.judul}` : 'Layanan Surat',
    description: surat?.deskripsi || 'Layanan surat online Desa Wotgalih.',
    alternates: { canonical: `/layanan-surat/${params.id}/${params.slug}` },
  };
}

export default function LayananSuratDetailRoute({ params }: { params: Params }) {
  const surat = getSuratById(Number(params.id));
  if (!surat) notFound();
  const page = getNegPage('layanan-surat');
  if (!page) notFound();
  return <LayananSuratPage html={page.content} />;
}
