import { describe, expect, it } from 'vitest';
import { changePasswordSchema, pengajuanSchema } from '@/lib/validations';

const basePengajuan = {
  nama: 'Budi Santoso',
  nik: '3328011504890001',
  noHp: '081234567890',
  alamat: 'RT 02 / RW 01, Dusun Karanganyar',
  jenisSurat: 'domisili',
  keperluan: 'Persyaratan kelengkapan pendaftaran pekerjaan',
};

describe('pengajuanSchema', () => {
  it('menerima pengajuan valid dan memberi lampiran default kosong', () => {
    const result = pengajuanSchema.parse(basePengajuan);
    expect(result.lampiranUrls).toEqual([]);
  });

  it('menerima path lampiran yang valid', () => {
    const result = pengajuanSchema.safeParse({
      ...basePengajuan,
      lampiranUrls: ['pengajuan/2026/12/abc-ktp.pdf'],
    });
    expect(result.success).toBe(true);
  });

  it('menolak path traversal', () => {
    const result = pengajuanSchema.safeParse({
      ...basePengajuan,
      lampiranUrls: ['../rahasia.pdf'],
    });
    expect(result.success).toBe(false);
  });

  it('menolak lebih dari 5 lampiran', () => {
    const result = pengajuanSchema.safeParse({
      ...basePengajuan,
      lampiranUrls: Array.from(
        { length: 6 },
        (_, index) => `pengajuan/2026/12/file-${index}.pdf`
      ),
    });
    expect(result.success).toBe(false);
  });

  it('menolak NIK yang bukan 16 digit', () => {
    const result = pengajuanSchema.safeParse({ ...basePengajuan, nik: '123' });
    expect(result.success).toBe(false);
  });
});

describe('changePasswordSchema', () => {
  it('menerima password baru yang valid', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'admin123',
      newPassword: 'passwordBaru123',
      confirmPassword: 'passwordBaru123',
    });
    expect(result.success).toBe(true);
  });

  it('menolak konfirmasi yang tidak cocok', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'admin123',
      newPassword: 'passwordBaru123',
      confirmPassword: 'berbeda123',
    });
    expect(result.success).toBe(false);
  });

  it('menolak password baru yang sama dengan password lama', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'admin123',
      newPassword: 'admin123',
      confirmPassword: 'admin123',
    });
    expect(result.success).toBe(false);
  });

  it('menolak password baru kurang dari 8 karakter', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'admin123',
      newPassword: 'pendek',
      confirmPassword: 'pendek',
    });
    expect(result.success).toBe(false);
  });
});
