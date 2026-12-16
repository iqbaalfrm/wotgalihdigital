export type NegNavItem = {
  label: string;
  href?: string;
  children?: NegNavItem[];
};

export const MAIN_NAV: NegNavItem[] = [
  {
    label: 'Pemerintah Desa',
    href: '#',
    children: [
      { label: 'Visi & Misi', href: '/visi-misi-kepala-desa' },
      { label: 'Wilayah Desa', href: '/wilayah-desa' },
      { label: 'Peta Spasial Desa', href: '/peta-spasial' },
      { label: 'Struktur Organisasi', href: '/struktur-organisasi' },
    ],
  },
  {
    label: 'Berita Desa',
    href: '/berita/semua',
  },
  {
    label: 'PPID',
    href: '#',
    children: [],
  },
  {
    label: 'Statistik',
    href: '#',
    children: [
      { label: 'Statistik APBDesa', href: '/statistik-keuangan' },
      { label: 'Infografis Penduduk', href: '/statistik-penduduk' },
    ],
  },
];

export const MOBILE_NAV: NegNavItem[] = [...MAIN_NAV];

export const QUICK_LINKS: { href: string; label: string }[] = [
  { href: '/', label: 'Beranda' },
  { href: '/visi-misi-kepala-desa', label: 'Visi & Misi Kepala Desa' },
  { href: '/wilayah-desa', label: 'Wilayah Desa' },
  { href: '/produk-hukum', label: 'Produk Hukum' },
  { href: '/informasi-publik', label: 'Informasi Publik' },
  { href: '/agenda', label: 'Agenda Desa' },
  { href: '/peta-spasial', label: 'Peta Spasial Desa' },
  { href: '/pembangunan-desa', label: 'Pembangunan Desa' },
  { href: '/layanan-surat', label: 'Prosedur Layanan Surat' },
  { href: '/prosedur-permintaan-data', label: 'Prosedur Permintaan Data' },
  { href: '/aduan-masyarakat', label: 'Aduan Masyarakat' },
  { href: '/tim-redaksi', label: 'Tim Redaksi' },
];

export const PUBLIC_SERVICE_LINKS: { href: string; label: string }[] = [
  { href: 'https://banjarkota.go.id/', label: 'Pemerintah Kota Banjar' },
  { href: 'https://banjarkecamatan.banjarkota.go.id/', label: 'Kecamatan Banjar' },
  { href: 'https://ppid.banjarkota.go.id/', label: 'PPID Kota Banjar' },
  { href: 'https://jdih.banjarkota.go.id/', label: 'JDIH Kota Banjar' },
  { href: 'https://www.lapor.go.id/', label: 'Lapor.go.id' },
  { href: 'https://cekbansos.kemensos.go.id/', label: 'Cek Bansos' },
  { href: 'https://oss.go.id/id', label: 'OSS RBA' },
  { href: 'https://kemendesa.go.id/', label: 'Kemendesa' },
];
