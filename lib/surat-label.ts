import { JENIS_SURAT_OPTIONS } from '@/lib/validations';
import { SURAT_LIST } from '@/lib/surat-forms';

/** Label jenis surat untuk data lama (kode) maupun data form baru (judul surat). */
export function getJenisSuratLabel(value: string): string {
  const fromNew = SURAT_LIST.find((s) => s.judul === value);
  if (fromNew) return fromNew.judul;
  const fromLegacy = JENIS_SURAT_OPTIONS.find((o) => o.id === value);
  if (fromLegacy) return fromLegacy.label;
  return value.replace(/_/g, ' ');
}

/** Opsi filter jenis surat di admin: gabungan kode lama + 10 surat form baru. */
export function getJenisSuratFilterOptions(): { id: string; label: string }[] {
  const legacy = JENIS_SURAT_OPTIONS.map((o) => ({ id: o.id, label: o.label }));
  const modern = SURAT_LIST.map((s) => ({ id: s.judul, label: s.judul }));
  const seen = new Set<string>();
  return [...legacy, ...modern].filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
