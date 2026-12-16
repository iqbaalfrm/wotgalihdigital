import { describe, expect, it } from 'vitest';
import { escapeCsvValue } from '@/lib/csv';

describe('escapeCsvValue', () => {
  it('mengutip nilai biasa', () => {
    expect(escapeCsvValue('Budi')).toBe('"Budi"');
  });

  it('mengutip koma dan tanda kutip', () => {
    expect(escapeCsvValue('Budi, S.')).toBe('"Budi, S."');
    expect(escapeCsvValue('Nama "Panggilan"')).toBe('"Nama ""Panggilan"""');
  });

  it('mencegah formula injection', () => {
    expect(escapeCsvValue('=SUM(1,2)')).toBe('"\'=SUM(1,2)"');
    expect(escapeCsvValue('+628123')).toBe('"\'+628123"');
    expect(escapeCsvValue('@user')).toBe('"\'@user"');
  });

  it('menangani null dan undefined', () => {
    expect(escapeCsvValue(null)).toBe('""');
    expect(escapeCsvValue(undefined)).toBe('""');
  });
});
