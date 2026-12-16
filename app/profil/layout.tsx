import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Profil & Potensi Desa',
  description:
    'Sejarah, visi dan misi, struktur perangkat, potensi ekonomi, serta wilayah Dusun Karanganyar dan Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal.',
  alternates: {
    canonical: '/profil',
  },
  openGraph: {
    title: 'Profil & Potensi Desa Wotgalih',
    description:
      'Sejarah, visi dan misi, struktur perangkat, potensi ekonomi, serta wilayah Desa Wotgalih.',
    url: '/profil',
  },
};

export default function ProfilLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
