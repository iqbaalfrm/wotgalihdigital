import { z } from 'zod';

export const JENIS_SURAT_OPTIONS = [
  { id: 'domisili', label: 'Surat Keterangan Domisili' },
  { id: 'pengantar_ktp', label: 'Surat Pengantar KTP/KK' },
  { id: 'keterangan_usaha', label: 'Surat Keterangan Usaha (SKU)' },
  { id: 'tidak_mampu', label: 'Surat Keterangan Tidak Mampu (SKTM)' },
  { id: 'pengantar_nikah', label: 'Surat Pengantar Nikah' },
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
});

export type PengajuanInput = z.infer<typeof pengajuanSchema>;

export const updateStatusSchema = z.object({
  status: z.enum(['diajukan', 'diproses', 'disetujui', 'ditolak', 'selesai'], {
    required_error: 'Status wajib dipilih',
  }),
  catatan: z.string().optional(),
});

export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
