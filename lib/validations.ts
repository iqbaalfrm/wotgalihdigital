import { z } from 'zod';

export const JENIS_SURAT_OPTIONS = [
  { id: 'domisili', label: 'Surat Keterangan Domisili' },
  { id: 'pengantar_ktp', label: 'Surat Pengantar KTP/KK' },
  { id: 'keterangan_usaha', label: 'Surat Keterangan Usaha (SKU)' },
  { id: 'tidak_mampu', label: 'Surat Keterangan Tidak Mampu (SKTM)' },
  { id: 'pengantar_nikah', label: 'Surat Pengantar Nikah' },
  { id: 'kehilangan', label: 'Surat Keterangan Kehilangan' },
  { id: 'kelahiran', label: 'Surat Keterangan Kelahiran' },
  { id: 'kematian', label: 'Surat Keterangan Kematian' },
  { id: 'pindah', label: 'Surat Keterangan Pindah' },
  { id: 'belum_menikah', label: 'Surat Keterangan Belum Menikah' },
  { id: 'penghasilan', label: 'Surat Keterangan Penghasilan' },
  { id: 'lainnya', label: 'Surat Keterangan Lainnya' },
] as const;

export const STATUS_LIST = [
  { id: 'diajukan', label: 'Diajukan', desc: 'Permohonan telah diterima sistem' },
  { id: 'diproses', label: 'Diproses', desc: 'Sedang ditinjau perangkat desa' },
  { id: 'disetujui', label: 'Disetujui', desc: 'Surat disetujui dan dibuatkan' },
  { id: 'ditolak', label: 'Ditolak', desc: 'Pengajuan tidak memenuhi syarat' },
  { id: 'selesai', label: 'Selesai', desc: 'Surat siap diambil / selesai' },
] as const;

export const pengajuanSchema = z.object({
  nama: z.string().min(3, { message: 'Nama lengkap minimal 3 karakter' }),
  nik: z
    .string()
    .length(16, { message: 'NIK harus tepat 16 digit angka' })
    .regex(/^\d+$/, { message: 'NIK hanya boleh berisi angka' }),
  noHp: z
    .string()
    .min(10, { message: 'Nomor HP minimal 10 digit' })
    .regex(/^(\+62|62|0)8[1-9][0-9]{6,10}$/, {
      message: 'Format Nomor HP tidak valid (contoh: 08123456789 atau +628123456789)',
    }),
  alamat: z.string().optional(),
  jenisSurat: z.string().min(1, { message: 'Pilih jenis surat yang diajukan' }),
  keperluan: z
    .string()
    .min(10, { message: 'Jelaskan keperluan pengajuan minimal 10 karakter' }),
  lampiranUrls: z
    .array(
      z
        .string()
        .min(1, { message: 'Path lampiran tidak boleh kosong' })
        .max(500, { message: 'Path lampiran terlalu panjang' })
        .refine(
          (value) =>
            /^pengajuan\/[A-Za-z0-9/_\-.]+$/.test(value) &&
            !value.includes('..'),
          { message: 'Path lampiran tidak valid' }
        )
    )
    .max(5, { message: 'Maksimal 5 lampiran' })
    .optional()
    .default([]),
});

export type PengajuanInput = z.infer<typeof pengajuanSchema>;

export const updateStatusSchema = z.object({
  status: z.enum(['diajukan', 'diproses', 'disetujui', 'ditolak', 'selesai'], {
    required_error: 'Status wajib dipilih',
  }),
  catatan: z.string().optional(),
});

export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { message: 'Password saat ini wajib diisi' }),
    newPassword: z
      .string()
      .min(8, { message: 'Password baru minimal 8 karakter' }),
    confirmPassword: z
      .string()
      .min(8, { message: 'Konfirmasi password minimal 8 karakter' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'Password baru harus berbeda dari password saat ini',
    path: ['newPassword'],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

const optionalSlug = z
  .string()
  .max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug hanya boleh huruf kecil, angka, dan tanda hubung',
  })
  .optional()
  .or(z.literal(''));

const optionalText = z.string().max(500).optional().or(z.literal(''));

export const beritaSchema = z.object({
  judul: z.string().min(5, { message: 'Judul minimal 5 karakter' }),
  slug: optionalSlug,
  ringkasan: z.string().min(20, { message: 'Ringkasan minimal 20 karakter' }),
  konten: z.string().min(50, { message: 'Konten minimal 50 karakter' }),
  kategori: z.string().min(2, { message: 'Kategori wajib dipilih' }),
  penulis: z.string().min(2, { message: 'Penulis minimal 2 karakter' }),
  gambarUrl: optionalText,
  status: z.enum(['draft', 'published'], {
    required_error: 'Status wajib dipilih',
  }),
  publishedAt: z.string().optional(),
});

export type BeritaInput = z.infer<typeof beritaSchema>;

export const agendaSchema = z.object({
  judul: z.string().min(5, { message: 'Judul minimal 5 karakter' }),
  deskripsi: z.string().min(20, { message: 'Deskripsi minimal 20 karakter' }),
  kategori: z.string().min(2, { message: 'Kategori wajib dipilih' }),
  lokasi: optionalText,
  mulai: z.string().min(1, { message: 'Tanggal mulai wajib diisi' }),
  selesai: z.string().optional(),
  status: z.enum(['akan_datang', 'berlangsung', 'selesai', 'dibatalkan'], {
    required_error: 'Status wajib dipilih',
  }),
});

export type AgendaInput = z.infer<typeof agendaSchema>;

export const produkHukumSchema = z.object({
  judul: z.string().min(5, { message: 'Judul minimal 5 karakter' }),
  slug: optionalSlug,
  jenis: z.string().min(2, { message: 'Jenis dokumen wajib dipilih' }),
  nomor: z.string().min(1, { message: 'Nomor wajib diisi' }),
  tahun: z.coerce
    .number()
    .int()
    .min(2000, { message: 'Tahun tidak valid' })
    .max(2100, { message: 'Tahun tidak valid' }),
  status: z.enum(['berlaku', 'dicabut'], {
    required_error: 'Status wajib dipilih',
  }),
  tanggalDitetapkan: z.string().optional(),
  ringkasan: optionalText,
  fileUrl: optionalText,
});

export type ProdukHukumInput = z.infer<typeof produkHukumSchema>;

export const informasiPublikSchema = z.object({
  judul: z.string().min(5, { message: 'Judul minimal 5 karakter' }),
  slug: optionalSlug,
  kategori: z.string().min(2, { message: 'Kategori wajib dipilih' }),
  ringkasan: z.string().min(20, { message: 'Ringkasan minimal 20 karakter' }),
  konten: z.string().min(50, { message: 'Konten minimal 50 karakter' }),
  fileUrl: optionalText,
  publishedAt: z.string().optional(),
});

export type InformasiPublikInput = z.infer<typeof informasiPublikSchema>;

export const layananSuratSchema = z.object({
  kode: z
    .string()
    .min(2)
    .regex(/^[a-z0-9_]+$/, {
      message: 'Kode hanya huruf kecil, angka, dan garis bawah',
    }),
  nama: z.string().min(5, { message: 'Nama layanan minimal 5 karakter' }),
  kategori: z.string().min(2, { message: 'Kategori wajib dipilih' }),
  deskripsi: z.string().min(20, { message: 'Deskripsi minimal 20 karakter' }),
  persyaratan: z.array(z.string().min(1)).default([]),
  prosedur: z.array(z.string().min(1)).default([]),
  slaHari: z.coerce.number().int().min(1).max(30).default(3),
  biaya: z.string().min(1).default('Gratis'),
  aktif: z.boolean().default(true),
});

export type LayananSuratInput = z.infer<typeof layananSuratSchema>;

export const wargaRegisterSchema = z
  .object({
    nik: z
      .string()
      .length(16, { message: 'NIK harus tepat 16 digit' })
      .regex(/^\d+$/, { message: 'NIK hanya boleh berisi angka' }),
    nama: z.string().min(3, { message: 'Nama minimal 3 karakter' }),
    noHp: z.string().regex(/^(\+62|62|0)8[1-9][0-9]{6,10}$/, {
      message: 'Format nomor HP tidak valid',
    }),
    alamat: z.string().optional(),
    password: z.string().min(8, { message: 'Kata sandi minimal 8 karakter' }),
    confirmPassword: z
      .string()
      .min(8, { message: 'Konfirmasi kata sandi minimal 8 karakter' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi kata sandi tidak cocok',
    path: ['confirmPassword'],
  });

export type WargaRegisterInput = z.infer<typeof wargaRegisterSchema>;

export const adminUserCreateSchema = z.object({
  nama: z.string().min(3, { message: 'Nama minimal 3 karakter' }),
  username: z
    .string()
    .min(3, { message: 'Username minimal 3 karakter' })
    .max(40, { message: 'Username maksimal 40 karakter' })
    .regex(/^[a-zA-Z0-9._-]+$/, {
      message: 'Username hanya boleh huruf, angka, titik, garis bawah, dan tanda hubung',
    }),
  role: z.enum(['super_admin', 'operator', 'editor'], {
    required_error: 'Role wajib dipilih',
  }),
  password: z.string().min(6, { message: 'Password minimal 6 karakter' }),
});

export const adminUserUpdateSchema = z.object({
  nama: z.string().min(3, { message: 'Nama minimal 3 karakter' }).optional(),
  role: z.enum(['super_admin', 'operator', 'editor']).optional(),
  password: z
    .string()
    .min(6, { message: 'Password minimal 6 karakter' })
    .optional()
    .or(z.literal('')),
});
