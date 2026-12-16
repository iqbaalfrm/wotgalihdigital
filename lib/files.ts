/**
 * Nama file tampilan dari path storage: buang folder dan prefix UUID/timestamp.
 */
export function getLampiranFileName(path: string): string {
  const base = path.split('/').pop() ?? path;
  return base.replace(/^[0-9a-f-]{36}-/i, '').replace(/^\d{13}-/, '');
}
