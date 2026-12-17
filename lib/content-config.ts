export type ContentType =
  | 'berita'
  | 'agenda'
  | 'produk-hukum'
  | 'informasi-publik';

export type ContentFieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'datetime-local'
  | 'number'
  | 'select'
  | 'url';

export interface ContentField {
  name: string;
  label: string;
  type: ContentFieldType;
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  span?: 1 | 2;
}

export interface ContentTypeConfig {
  type: ContentType;
  label: string;
  singular: string;
  endpoint: string;
  publicPath: string;
  description: string;
  titleField: string;
  statusField?: string;
  dateField?: string;
  fields: ContentField[];
  statusLabels?: Record<string, string>;
}

const NEWS_CATEGORIES = [
  { value: 'Kegiatan Desa', label: 'Kegiatan Desa' },
  { value: 'Pembangunan', label: 'Pembangunan' },
  { value: 'Sosial Budaya', label: 'Sosial Budaya' },
  { value: 'Kesehatan', label: 'Kesehatan' },
  { value: 'Pengumuman', label: 'Pengumuman' },
];

const AGENDA_CATEGORIES = [
  { value: 'Musyawarah', label: 'Musyawarah' },
  { value: 'Pelayanan', label: 'Pelayanan' },
  { value: 'Pembangunan', label: 'Pembangunan' },
  { value: 'Sosial Budaya', label: 'Sosial Budaya' },
  { value: 'Kesehatan', label: 'Kesehatan' },
  { value: 'Pendidikan', label: 'Pendidikan' },
  { value: 'Lainnya', label: 'Lainnya' },
];

const INFO_CATEGORIES = [
  { value: 'Perencanaan', label: 'Perencanaan' },
  { value: 'Keuangan', label: 'Keuangan' },
  { value: 'Kependudukan', label: 'Kependudukan' },
  { value: 'PPID', label: 'PPID' },
  { value: 'Layanan', label: 'Layanan' },
  { value: 'Lainnya', label: 'Lainnya' },
];

const LEGAL_TYPES = [
  { value: 'Peraturan Desa', label: 'Peraturan Desa' },
  { value: 'Keputusan Kepala Desa', label: 'Keputusan Kepala Desa' },
  { value: 'Peraturan Kepala Desa', label: 'Peraturan Kepala Desa' },
  { value: 'Berita Desa', label: 'Berita Desa' },
];

export const CONTENT_TYPES: Record<ContentType, ContentTypeConfig> = {
  berita: {
    type: 'berita',
    label: 'Berita',
    singular: 'Berita',
    endpoint: '/api/admin/content/berita',
    publicPath: '/berita',
    description: 'Kelola berita, kegiatan, dan pengumuman desa.',
    titleField: 'judul',
    statusField: 'status',
    dateField: 'publishedAt',
    statusLabels: { draft: 'Draft', published: 'Terbit' },
    fields: [
      { name: 'judul', label: 'Judul', type: 'text', required: true, span: 2 },
      {
        name: 'slug',
        label: 'Slug URL',
        type: 'text',
        placeholder: 'otomatis dari judul',
      },
      {
        name: 'kategori',
        label: 'Kategori',
        type: 'select',
        required: true,
        options: NEWS_CATEGORIES,
      },
      { name: 'penulis', label: 'Penulis', type: 'text', required: true },
      {
        name: 'ringkasan',
        label: 'Ringkasan',
        type: 'textarea',
        required: true,
        span: 2,
      },
      {
        name: 'konten',
        label: 'Isi Berita',
        type: 'textarea',
        required: true,
        span: 2,
      },
      { name: 'gambarUrl', label: 'URL Gambar', type: 'url', span: 2 },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        required: true,
        options: [
          { value: 'draft', label: 'Draft' },
          { value: 'published', label: 'Terbit' },
        ],
      },
      {
        name: 'publishedAt',
        label: 'Tanggal & Jam Terbit (WIB)',
        type: 'datetime-local',
      },
    ],
  },
  agenda: {
    type: 'agenda',
    label: 'Agenda',
    singular: 'Agenda',
    endpoint: '/api/admin/content/agenda',
    publicPath: '/agenda',
    description: 'Kelola agenda kegiatan dan musyawarah desa.',
    titleField: 'judul',
    statusField: 'status',
    dateField: 'mulai',
    statusLabels: {
      akan_datang: 'Akan Datang',
      berlangsung: 'Berlangsung',
      selesai: 'Selesai',
      dibatalkan: 'Dibatalkan',
    },
    fields: [
      { name: 'judul', label: 'Judul Agenda', type: 'text', required: true, span: 2 },
      {
        name: 'kategori',
        label: 'Kategori',
        type: 'select',
        required: true,
        options: AGENDA_CATEGORIES,
      },
      { name: 'lokasi', label: 'Lokasi', type: 'text' },
      {
        name: 'mulai',
        label: 'Mulai',
        type: 'datetime-local',
        required: true,
      },
      { name: 'selesai', label: 'Selesai', type: 'datetime-local' },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        required: true,
        options: [
          { value: 'akan_datang', label: 'Akan Datang' },
          { value: 'berlangsung', label: 'Berlangsung' },
          { value: 'selesai', label: 'Selesai' },
          { value: 'dibatalkan', label: 'Dibatalkan' },
        ],
      },
      {
        name: 'deskripsi',
        label: 'Deskripsi',
        type: 'textarea',
        required: true,
        span: 2,
      },
    ],
  },
  'produk-hukum': {
    type: 'produk-hukum',
    label: 'Produk Hukum',
    singular: 'Produk Hukum',
    endpoint: '/api/admin/content/produk-hukum',
    publicPath: '/produk-hukum',
    description: 'Kelola peraturan desa, keputusan, dan dokumen hukum.',
    titleField: 'judul',
    statusField: 'status',
    dateField: 'tanggalDitetapkan',
    statusLabels: { berlaku: 'Berlaku', dicabut: 'Dicabut' },
    fields: [
      { name: 'judul', label: 'Judul Dokumen', type: 'text', required: true, span: 2 },
      {
        name: 'slug',
        label: 'Slug URL',
        type: 'text',
        placeholder: 'otomatis dari judul',
      },
      {
        name: 'jenis',
        label: 'Jenis Dokumen',
        type: 'select',
        required: true,
        options: LEGAL_TYPES,
      },
      { name: 'nomor', label: 'Nomor', type: 'text', required: true },
      { name: 'tahun', label: 'Tahun', type: 'number', required: true },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        required: true,
        options: [
          { value: 'berlaku', label: 'Berlaku' },
          { value: 'dicabut', label: 'Dicabut' },
        ],
      },
      {
        name: 'tanggalDitetapkan',
        label: 'Tanggal Ditetapkan',
        type: 'date',
      },
      { name: 'fileUrl', label: 'URL Dokumen', type: 'url', span: 2 },
      {
        name: 'ringkasan',
        label: 'Ringkasan',
        type: 'textarea',
        span: 2,
      },
    ],
  },
  'informasi-publik': {
    type: 'informasi-publik',
    label: 'Informasi Publik',
    singular: 'Informasi Publik',
    endpoint: '/api/admin/content/informasi-publik',
    publicPath: '/informasi-publik',
    description: 'Kelola dokumen PPID dan informasi publik desa.',
    titleField: 'judul',
    statusField: 'publishedAt',
    dateField: 'publishedAt',
    fields: [
      { name: 'judul', label: 'Judul Informasi', type: 'text', required: true, span: 2 },
      {
        name: 'slug',
        label: 'Slug URL',
        type: 'text',
        placeholder: 'otomatis dari judul',
      },
      {
        name: 'kategori',
        label: 'Kategori',
        type: 'select',
        required: true,
        options: INFO_CATEGORIES,
      },
      {
        name: 'ringkasan',
        label: 'Ringkasan',
        type: 'textarea',
        required: true,
        span: 2,
      },
      {
        name: 'konten',
        label: 'Isi Informasi',
        type: 'textarea',
        required: true,
        span: 2,
      },
      { name: 'fileUrl', label: 'URL Dokumen', type: 'url', span: 2 },
      {
        name: 'publishedAt',
        label: 'Tanggal Publikasi',
        type: 'datetime-local',
      },
    ],
  },
};

export function isContentType(value: string): value is ContentType {
  return value in CONTENT_TYPES;
}

export function getContentConfig(value: string): ContentTypeConfig {
  if (!isContentType(value)) {
    throw new Error(`Tipe konten tidak dikenal: ${value}`);
  }
  return CONTENT_TYPES[value];
}
