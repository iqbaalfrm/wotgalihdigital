export const PENGAJUAN_SORT_MAP: Record<string, { createdAt?: 'asc' | 'desc'; nama?: 'asc' | 'desc' }> =
  {
    createdAt_desc: { createdAt: 'desc' },
    createdAt_asc: { createdAt: 'asc' },
    nama_asc: { nama: 'asc' },
    nama_desc: { nama: 'desc' },
  };

export function buildPengajuanWhere(searchParams: URLSearchParams) {
  const status = searchParams.get('status') || undefined;
  const jenis = searchParams.get('jenis') || undefined;
  const search = searchParams.get('search')?.trim() || undefined;

  const whereClause: any = {};

  if (status && status !== 'all') {
    whereClause.status = status;
  }

  if (jenis && jenis !== 'all') {
    whereClause.jenisSurat = jenis;
  }

  if (search) {
    whereClause.OR = [
      { nama: { contains: search, mode: 'insensitive' } },
      { nomorPengajuan: { contains: search, mode: 'insensitive' } },
      { nik: { contains: search, mode: 'insensitive' } },
    ];
  }

  return whereClause;
}

export function getPengajuanPagination(searchParams: URLSearchParams) {
  const pageParam = Number.parseInt(searchParams.get('page') || '', 10);
  const pageSizeParam = Number.parseInt(searchParams.get('pageSize') || '', 10);

  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const pageSize =
    Number.isFinite(pageSizeParam) && pageSizeParam > 0
      ? Math.min(pageSizeParam, 100)
      : 20;

  const sortKey = searchParams.get('sort') || 'createdAt_desc';
  const orderBy = PENGAJUAN_SORT_MAP[sortKey] ?? PENGAJUAN_SORT_MAP.createdAt_desc;

  return { page, pageSize, sortKey, orderBy };
}
