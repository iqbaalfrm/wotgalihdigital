export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

export function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  let normalized = value.trim();
  if (!normalized) return null;

  // Input datetime-local/date dari browser tidak membawa zona waktu.
  // Perlakukan sebagai waktu WIB (Asia/Jakarta, +07:00), bukan waktu server.
  const local = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(
    normalized
  );
  if (local) {
    const [, year, month, day, hour = '00', minute = '00', second = '00'] = local;
    normalized = `${year}-${month}-${day}T${hour}:${minute}:${second}+07:00`;
  }

  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function emptyToNull(value?: string | null): string | null {
  const trimmed = (value || '').trim();
  return trimmed ? trimmed : null;
}

export function formatDateId(
  value: string | Date | null | undefined,
  withTime = false
): string {
  if (!value) return '-';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '-';

  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date);

  return withTime ? `${formatted.replace(/\./g, ':')} WIB` : formatted;
}

function jakartaParts(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') map[part.type] = part.value;
  }
  return map;
}

export function toDateTimeLocal(value?: string | Date | null): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const parts = jakartaParts(date);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function toDateInput(value?: string | Date | null): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const parts = jakartaParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}
