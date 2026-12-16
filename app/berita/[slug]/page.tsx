import type { Metadata } from 'next';
import { NegPage } from '@/components/neg/NegPage';
import NegStaticPage from '@/components/neg/NegStaticPage';
import { NEG_PAGE_KEYS, getNegPage, negMetadata } from '@/lib/neg-pages';
import {
  buildBeritaDetailHtml,
  getBeritaBySlug,
  getPublishedBerita,
} from '@/lib/public-content';

type Params = { slug: string };

export const dynamic = 'force-dynamic';

const STATIC_BERITA_SLUGS = [
  'semua',
  'musyawarah-desa-penyusunan-rkpd-2027-desa-wotgalih',
  'kerja-bakti-normalisasi-saluran-irigasi-desa-wotgalih',
  'posyandu-balita-dan-pemeriksaan-lansia-desa-wotgalih',
  'pelatihan-pengemasan-dan-pemasaran-umkm-desa-wotgalih',
  'penyaluran-bantuan-pangan-keluarga-penerima-manfaat-desa-wotgalih',
  'layanan-surat-online-desa-wotgalih-tanpa-login',
];

function resolveStaticKey(slug: string): string {
  if (slug === 'semua') return 'berita/semua';
  return `baca/${slug}`;
}

export function generateStaticParams(): Params[] {
  return STATIC_BERITA_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const key = resolveStaticKey(params.slug);
  if (getNegPage(key)) return negMetadata(key);
  if (params.slug === 'semua') return negMetadata('berita/semua');

  const berita = await getBeritaBySlug(params.slug);
  if (!berita) return { title: 'Berita Tidak Ditemukan' };
  return {
    title: berita.judul,
    description: berita.ringkasan,
    alternates: { canonical: `/berita/${berita.slug}` },
    openGraph: {
      title: berita.judul,
      description: berita.ringkasan,
      type: 'article',
    },
  };
}

export default async function BeritaDetailPage({ params }: { params: Params }) {
  const key = resolveStaticKey(params.slug);
  if (getNegPage(key)) {
    return <NegStaticPage slug={key} />;
  }

  const berita = await getBeritaBySlug(params.slug);
  if (berita) {
    const templateKey = NEG_PAGE_KEYS.find((k) => k.startsWith('baca/'));
    const template = templateKey ? getNegPage(templateKey)?.content : undefined;
    if (template) {
      const others = await getPublishedBerita(12);
      const html = buildBeritaDetailHtml(template, berita, others);
      return <NegPage html={html} />;
    }
  }

  // fallback ke halaman statis dummy bila ada
  if (getNegPage(`baca/${params.slug}`)) {
    return <NegStaticPage slug={`baca/${params.slug}`} />;
  }
  return <NegStaticPage slug="not-found" />;
}
