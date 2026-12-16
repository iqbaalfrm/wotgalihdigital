export type PerangkatDefault = {
  nama: string;
  nik: string;
  jabatan: string;
  fotoUrl: string | null;
  urutan: number;
};

export const PERANGKAT_DEFAULT: PerangkatDefault[] = [
  { nama: 'WARJI', nik: '3328070503710002', jabatan: 'Kepala Desa', fotoUrl: '/neg/theme/avatar/aparatur-1.svg', urutan: 1 },
  { nama: 'DEDI YATNO', nik: '3328070802840008', jabatan: 'Sekretaris Desa', fotoUrl: '/neg/theme/avatar/aparatur-2.svg', urutan: 2 },
  { nama: 'HENDI PRABOWO', nik: '3328071903860005', jabatan: 'Kasi Pemerintahan', fotoUrl: '/neg/theme/avatar/aparatur-3.svg', urutan: 3 },
  { nama: 'NASORI', nik: '3328070711670004', jabatan: 'Kasi Kesejahteraan', fotoUrl: '/neg/theme/avatar/aparatur-4.svg', urutan: 4 },
  { nama: 'SUTRIYO', nik: '3328070206940012', jabatan: 'Kasi Pelayanan', fotoUrl: '/neg/theme/avatar/aparatur-5.svg', urutan: 5 },
  { nama: 'HARTOPO', nik: '3328070409880009', jabatan: 'Kaur Perencanaan', fotoUrl: '/neg/theme/avatar/aparatur-6.svg', urutan: 6 },
  { nama: 'TEGAR WICAKSONO', nik: '3328071607920002', jabatan: 'Kaur Keuangan', fotoUrl: '/neg/theme/avatar/aparatur-7.svg', urutan: 7 },
  { nama: 'BAMBANG SUCIPTO', nik: '3328070107970226', jabatan: 'Kaur Tata Usaha & Umum', fotoUrl: '/neg/theme/avatar/aparatur-8.svg', urutan: 8 },
];
