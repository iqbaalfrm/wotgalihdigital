import { describe, expect, it } from 'vitest';
import { getLampiranFileName } from '@/lib/files';

describe('getLampiranFileName', () => {
  it('membuang folder dan prefix UUID', () => {
    expect(
      getLampiranFileName(
        'pengajuan/2026/12/123e4567-e89b-12d3-a456-426614174000-ktp.pdf'
      )
    ).toBe('ktp.pdf');
  });

  it('membuang prefix timestamp', () => {
    expect(getLampiranFileName('pengajuan/2026/12/1700000000000-kk.jpg')).toBe(
      'kk.jpg'
    );
  });

  it('mengembalikan nama dasar jika tanpa prefix', () => {
    expect(getLampiranFileName('pengajuan/2026/12/surat.pdf')).toBe('surat.pdf');
  });
});
