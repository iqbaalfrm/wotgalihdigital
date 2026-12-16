import type { MetadataRoute } from 'next';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://wotgalihdigital.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: '', priority: 1, changeFrequency: 'weekly' as const },
    { path: '/profil', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/berita', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/agenda', priority: 0.7, changeFrequency: 'weekly' as const },
    { path: '/produk-hukum', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/informasi-publik', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/layanan-surat', priority: 0.9, changeFrequency: 'monthly' as const },
    {
      path: '/layanan-surat/katalog',
      priority: 0.8,
      changeFrequency: 'monthly' as const,
    },
    { path: '/cek-status', priority: 0.7, changeFrequency: 'monthly' as const },
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
