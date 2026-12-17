import { z } from 'zod';

export const perangkatSchema = z.object({
  nama: z.string().min(2, { message: 'Nama minimal 2 karakter' }),
  nik: z.string().max(32).optional().or(z.literal('')),
  jabatan: z.string().min(2, { message: 'Jabatan minimal 2 karakter' }),
  fotoUrl: z.string().max(3_000_000).optional().or(z.literal('')),
  urutan: z.coerce.number().int().min(0).max(999).optional(),
  aktif: z.boolean().optional(),
});
