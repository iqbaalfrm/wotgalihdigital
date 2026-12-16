import { describe, expect, it } from 'vitest';
import { canTransitionStatus, getStatusLabel } from '@/lib/status';

describe('status transitions', () => {
  it('mengizinkan alur normal', () => {
    expect(canTransitionStatus('diajukan', 'diproses')).toBe(true);
    expect(canTransitionStatus('diproses', 'disetujui')).toBe(true);
    expect(canTransitionStatus('disetujui', 'selesai')).toBe(true);
  });

  it('mengizinkan penolakan dari diajukan/diproses', () => {
    expect(canTransitionStatus('diajukan', 'ditolak')).toBe(true);
    expect(canTransitionStatus('diproses', 'ditolak')).toBe(true);
  });

  it('menolak lompatan mundur', () => {
    expect(canTransitionStatus('selesai', 'diajukan')).toBe(false);
    expect(canTransitionStatus('disetujui', 'diproses')).toBe(false);
    expect(canTransitionStatus('selesai', 'selesai')).toBe(false);
  });

  it('memberi label yang ramah', () => {
    expect(getStatusLabel('diajukan')).toBe('Diajukan');
    expect(getStatusLabel('tidak_dikenal')).toBe('tidak_dikenal');
  });
});
