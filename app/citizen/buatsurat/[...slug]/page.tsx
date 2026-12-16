import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SURAT_LIST, getSuratBySlug } from '@/lib/surat-forms';
import { PengajuanSuratForm } from '@/components/forms/PengajuanSuratForm';

type Params = { slug: string[] };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return SURAT_LIST.map((surat) => ({
    slug: surat.url.replace('/citizen/buatsurat/', '').split('/'),
  }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const surat = getSuratBySlug(params.slug);
  if (!surat) return { title: 'Pengajuan Surat' };
  return {
    title: `Pengajuan ${surat.judul}`,
    description: `Formulir pengajuan ${surat.judul} online Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal.`,
    alternates: { canonical: surat.url },
  };
}

export default function BuatSuratPage({ params }: { params: Params }) {
  const surat = getSuratBySlug(params.slug);
  if (!surat) notFound();
  return (
    <div className="ps-page">
      <div className="main-container">
        <PengajuanSuratForm surat={surat} />
      </div>
    </div>
  );
}
