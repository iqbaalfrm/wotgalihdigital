import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pengajuan Berhasil',
  description:
    'Konfirmasi pengajuan surat Desa Wotgalih beserta nomor pengajuan untuk pemantauan status.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function BerhasilLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
