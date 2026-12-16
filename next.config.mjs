/** @type {import('next').NextConfig} */
const nextConfig = {
  // Type checking dan lint dijalankan saat build.
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  async redirects() {
    return [
      { source: '/citizen/login', destination: '/layanan-surat', permanent: false },
      { source: '/citizen/signup', destination: '/layanan-surat', permanent: false },
      { source: '/citizen/forgot', destination: '/layanan-surat', permanent: false },
      { source: '/citizen/riwayat', destination: '/layanan-surat', permanent: false },
      { source: '/citizen/pendudukbaru', destination: '/layanan-surat', permanent: false },
      { source: '/citizen/dashboard', destination: '/layanan-surat', permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
        ],
      },
    ];
  },
};

export default nextConfig;
