export type EditablePageDef = {
  slug: string;
  label: string;
  group: string;
  description: string;
};

export const EDITABLE_PAGES: EditablePageDef[] = [
  {
    slug: 'home',
    label: 'Beranda (Landing Page)',
    group: 'Beranda',
    description: 'Halaman utama (landing page) Desa Wotgalih.',
  },
  {
    slug: 'visi-misi-kepala-desa',
    label: 'Visi & Misi',
    group: 'Pemerintah Desa',
    description: 'Halaman visi, misi, dan program Kepala Desa Wotgalih.',
  },
  {
    slug: 'wilayah-desa',
    label: 'Wilayah Desa',
    group: 'Pemerintah Desa',
    description: 'Halaman batas wilayah, dusun, dan potensi Desa Wotgalih.',
  },
  {
    slug: 'peta-spasial',
    label: 'Peta Spasial Desa',
    group: 'Pemerintah Desa',
    description: 'Halaman peta spasial dan sebaran fasilitas Desa Wotgalih.',
  },
  {
    slug: 'struktur-organisasi',
    label: 'Struktur Organisasi',
    group: 'Pemerintah Desa',
    description: 'Halaman struktur organisasi Pemerintah Desa Wotgalih.',
  },
  {
    slug: 'statistik-keuangan',
    label: 'Statistik APBDesa',
    group: 'Statistik',
    description: 'Halaman transparansi dan statistik APBDesa.',
  },
  {
    slug: 'statistik-penduduk',
    label: 'Infografis Penduduk',
    group: 'Statistik',
    description: 'Halaman infografis data kependudukan Desa Wotgalih.',
  },
];

export function isEditablePageSlug(slug: string): boolean {
  return EDITABLE_PAGES.some((p) => p.slug === slug);
}

export function getEditablePageDef(slug: string): EditablePageDef | undefined {
  return EDITABLE_PAGES.find((p) => p.slug === slug);
}

export const MAIN_MENU_SETTING_KEY = 'main_menu';
