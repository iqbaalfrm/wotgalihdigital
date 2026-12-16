import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pengajuan Surat Online',
  description:
    'Ajukan Surat Keterangan Domisili, Pengantar KTP/KK, SKU, SKTM, dan surat pengantar nikah secara online. Unggah persyaratan dan pantau status pengajuan.',
  alternates: {
    canonical: '/layanan-surat',
  },
  openGraph: {
    title: 'Pengajuan Surat Online Desa Wotgalih',
    description:
      'Ajukan surat administrasi desa secara online dan unggah persyaratan dengan aman.',
    url: '/layanan-surat',
  },
};

export default function LayananSuratLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
