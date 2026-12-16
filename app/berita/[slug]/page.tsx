import type { Metadata } from 'next';
import NegStaticPage from '@/components/neg/NegStaticPage';
import { getNegPage, negMetadata } from '@/lib/neg-pages';

type Params = { slug: string };

function resolveKey(slug: string): string {
  if (slug === 'semua') return 'berita/semua';
  return `baca/${slug}`;
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const key = resolveKey(params.slug);
  return negMetadata(key);
}

export function generateStaticParams(): Params[] {
  return [
    { slug: 'semua' },
    { slug: 'musyawarah-desa-penyusunan-rkpd-2027-desa-wotgalih' },
    { slug: 'kerja-bakti-normalisasi-saluran-irigasi-desa-wotgalih' },
    { slug: 'posyandu-balita-dan-pemeriksaan-lansia-desa-wotgalih' },
    { slug: 'pelatihan-pengemasan-dan-pemasaran-umkm-desa-wotgalih' },
    { slug: 'penyaluran-bantuan-pangan-keluarga-penerima-manfaat-desa-wotgalih' },
    { slug: 'layanan-surat-online-desa-wotgalih-tanpa-login' },
  ];
}

export default function BeritaDetailPage({ params }: { params: Params }) {
  const key = resolveKey(params.slug);
  if (!getNegPage(key)) {
    return <NegStaticPage slug={`baca/${params.slug}`} />;
  }
  return <NegStaticPage slug={key} />;
}
