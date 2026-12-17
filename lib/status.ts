import { STATUS_LIST } from '@/lib/validations';

/**
 * Peta transisi status yang diperbolehkan.
 * Mencegah status melompat mundur atau melewati tahapan verifikasi.
 */
export const STATUS_TRANSITIONS: Record<string, readonly string[]> = {
  diajukan: ['diproses', 'ditolak'],
  diproses: ['disetujui', 'selesai', 'ditolak'],
  disetujui: ['selesai'],
  ditolak: ['diproses'],
  selesai: [],
};

export function canTransitionStatus(from: string, to: string): boolean {
  return (STATUS_TRANSITIONS[from] ?? []).includes(to);
}

export function getStatusLabel(status: string): string {
  return STATUS_LIST.find((item) => item.id === status)?.label ?? status;
}
