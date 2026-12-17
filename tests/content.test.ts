import { describe, expect, it } from 'vitest';
import {
  emptyToNull,
  formatDateId,
  parseDate,
  slugify,
  toDateInput,
  toDateTimeLocal,
} from '@/lib/content';

describe('slugify', () => {
  it('membuat slug dari judul Indonesia', () => {
    expect(slugify('Musyawarah Desa Penyusunan RKPDes 2027')).toBe(
      'musyawarah-desa-penyusunan-rkpdes-2027'
    );
  });

  it('membuang karakter khusus dan spasi berlebih', () => {
    expect(slugify('  Surat Keterangan Tidak Mampu (SKTM)  ')).toBe(
      'surat-keterangan-tidak-mampu-sktm'
    );
  });
});

describe('parseDate dan emptyToNull', () => {
  it('mengembalikan null untuk input kosong', () => {
    expect(parseDate('')).toBeNull();
    expect(parseDate(null)).toBeNull();
    expect(emptyToNull('   ')).toBeNull();
  });

  it('mengembalikan Date untuk input valid', () => {
    const date = parseDate('2026-12-20T08:00:00+07:00');
    expect(date).toBeInstanceOf(Date);
    expect(date?.getTime()).not.toBeNaN();
  });

  it('menganggap input datetime-local tanpa zona waktu sebagai WIB', () => {
    expect(parseDate('2026-12-20T08:00')?.toISOString()).toBe('2026-12-20T01:00:00.000Z');
    expect(parseDate('2026-12-20T08:30:15')?.toISOString()).toBe('2026-12-20T01:30:15.000Z');
    expect(parseDate('2026-12-20')?.toISOString()).toBe('2026-12-19T17:00:00.000Z');
  });
});

describe('format tanggal untuk form dan tampilan', () => {
  const iso = '2026-12-20T08:00:00+07:00';

  it('mengubah ISO ke nilai datetime-local WIB', () => {
    expect(toDateTimeLocal(iso)).toBe('2026-12-20T08:00');
  });

  it('mengubah ISO ke nilai date input', () => {
    expect(toDateInput(iso)).toBe('2026-12-20');
  });

  it('menampilkan tanggal Indonesia', () => {
    expect(formatDateId(iso)).toContain('2026');
    expect(formatDateId(null)).toBe('-');
  });
});
