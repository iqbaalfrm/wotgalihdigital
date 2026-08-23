import type { Metadata } from 'next';
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { PublicWrapper } from '@/components/layout/PublicWrapper';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Desa Wotgalih - Website Resmi & Layanan Surat Online',
  description:
    'Portal Resmi Pemerintah Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal. Layanan pengajuan surat administrasi online & profil desa.',
  keywords: [
    'Desa Wotgalih',
    'Jatinegara',
    'Kabupaten Tegal',
    'Layanan Surat Online',
    'Profil Desa Wotgalih',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans bg-sand-light text-ocean-dark antialiased min-h-screen flex flex-col selection:bg-ochre selection:text-white">
        <PublicWrapper>{children}</PublicWrapper>
      </body>
    </html>
  );
}
