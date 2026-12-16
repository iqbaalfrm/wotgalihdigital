import { describe, expect, it } from 'vitest';
import {
  CONTENT_TYPES,
  getContentConfig,
  isContentType,
} from '@/lib/content-config';

describe('content config', () => {
  it('mengenali empat tipe konten', () => {
    expect(isContentType('berita')).toBe(true);
    expect(isContentType('agenda')).toBe(true);
    expect(isContentType('produk-hukum')).toBe(true);
    expect(isContentType('informasi-publik')).toBe(true);
    expect(isContentType('lainnya')).toBe(false);
  });

  it('memiliki field dan endpoint untuk berita', () => {
    const config = getContentConfig('berita');
    expect(config.endpoint).toBe('/api/admin/content/berita');
    expect(config.fields.some((field) => field.name === 'judul')).toBe(true);
    expect(config.fields.some((field) => field.name === 'konten')).toBe(true);
  });

  it('memiliki label status agenda', () => {
    const config = CONTENT_TYPES.agenda;
    expect(config.statusLabels?.akan_datang).toBe('Akan Datang');
    expect(config.statusLabels?.selesai).toBe('Selesai');
  });

  it('menolak tipe yang tidak dikenal', () => {
    expect(() => getContentConfig('tidak-ada')).toThrow();
  });
});
