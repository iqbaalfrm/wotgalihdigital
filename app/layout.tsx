import type { Metadata } from 'next';
import './globals.css';
import { PublicWrapper } from '@/components/layout/PublicWrapper';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://wotgalih.id';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Desa Wotgalih - Jatinegara',
    template: '%s · Desa Wotgalih',
  },
  description:
    'Website resmi dan layanan digital Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal',
  keywords: [
    'wotgalih',
    'desa wotgalih',
    'desa milenial',
    'demil',
    'website resmi desa wotgalih',
    'website wotgalih',
    'website desa wotgalih',
  ],
  icons: {
    icon: [
      { url: '/neg/theme/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/neg/theme/favicon-64.png', sizes: '64x64', type: 'image/png' },
      { url: '/neg/theme/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/neg/theme/favicon.ico',
    apple: '/neg/theme/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/',
    siteName: 'Desa Wotgalih',
    title: 'Desa Wotgalih - Jatinegara',
    description:
      'Website resmi dan layanan digital Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal',
  },
  robots: {
    index: true,
    follow: true,
  },
  category: 'government',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id-ID">
      <body className="font-sans antialiased min-h-screen flex flex-col bg-neg-surface text-neg-ink">
        <PublicWrapper>{children}</PublicWrapper>
      </body>
    </html>
  );
}
