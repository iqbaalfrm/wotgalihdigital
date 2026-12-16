import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cek Status Pengajuan',
  description:
    'Pantau progres pengajuan surat Desa Wotgalih menggunakan nomor pengajuan dan 6 digit terakhir NIK atau 4 digit terakhir nomor HP.',
  alternates: {
    canonical: '/cek-status',
  },
  openGraph: {
    title: 'Cek Status Pengajuan Surat Desa Wotgalih',
    description:
      'Pantau progres pengajuan surat menggunakan nomor pengajuan dan verifikasi NIK/No. HP.',
    url: '/cek-status',
  },
};

export default function CekStatusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
