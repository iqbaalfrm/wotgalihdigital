'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminSelect,
  EmptyState,
  PageHeader,
  StatusBadge,
} from '@/components/admin/ui';
import { getJenisSuratFilterOptions, getJenisSuratLabel } from '@/lib/surat-label';

interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export default function AdminPengajuanPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [jenisFilter, setJenisFilter] = useState('all');
  const [sort, setSort] = useState('createdAt_desc');

  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 1,
  });

  const loadPengajuan = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (jenisFilter !== 'all') params.append('jenis', jenisFilter);
      params.append('page', String(page));
      params.append('pageSize', String(meta.pageSize));
      params.append('sort', sort);

      const res = await fetch(`/api/admin/pengajuan?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        if (json.meta) {
          setMeta(json.meta);
          if (json.meta.totalPages < page) {
            setPage(Math.max(1, json.meta.totalPages));
          }
        }
      }
    } catch (err) {
      console.error('Error fetching pengajuan data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPengajuan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, jenisFilter, sort, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page === 1) loadPengajuan();
    else setPage(1);
  };

  const goToPage = (nextPage: number) => {
    setPage(Math.min(Math.max(nextPage, 1), Math.max(1, meta.totalPages)));
  };

  const exportParams = new URLSearchParams();
  if (search) exportParams.append('search', search);
  if (statusFilter !== 'all') exportParams.append('status', statusFilter);
  if (jenisFilter !== 'all') exportParams.append('jenis', jenisFilter);
  const exportHref = `/api/admin/pengajuan/export?${exportParams.toString()}`;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Pelayanan Surat"
        title="Kelola Pengajuan Surat"
        description="Daftar permohonan administrasi warga Desa Wotgalih yang masuk melalui formulir online."
        actions={
          <>
            <a
              href={exportHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-neg-ink/10 bg-white px-4 py-2.5 text-xs font-semibold text-neg-ink-secondary transition hover:bg-neg-surface-alt sm:text-sm"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </a>
            <AdminButton
              variant="outline"
              onClick={loadPengajuan}
              leftIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />}
            >
              Refresh
            </AdminButton>
          </>
        }
      />

      {/* Filters */}
      <AdminCard className="p-4 sm:p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-12"
        >
          <div className="xl:col-span-4">
            <AdminInput
              placeholder="Cari nama, NIK, atau nomor pengajuan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              aria-label="Cari pengajuan"
            />
          </div>
          <div className="xl:col-span-3">
            <AdminSelect
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter status"
            >
              <option value="all">Semua Status</option>
              <option value="diajukan">Diajukan</option>
              <option value="diproses">Diproses</option>
              <option value="disetujui">Disetujui</option>
              <option value="ditolak">Ditolak</option>
              <option value="selesai">Selesai</option>
            </AdminSelect>
          </div>
          <div className="xl:col-span-3">
            <AdminSelect
              value={jenisFilter}
              onChange={(e) => {
                setJenisFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter jenis surat"
            >
              <option value="all">Semua Jenis Surat</option>
              {getJenisSuratFilterOptions().map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </AdminSelect>
          </div>
          <div className="xl:col-span-2">
            <AdminSelect
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Urutkan pengajuan"
            >
              <option value="createdAt_desc">Terbaru</option>
              <option value="createdAt_asc">Terlama</option>
              <option value="nama_asc">Nama A–Z</option>
              <option value="nama_desc">Nama Z–A</option>
            </AdminSelect>
          </div>
        </form>
      </AdminCard>

      {/* Table */}
      <AdminCard className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neg-ink/[0.07] px-5 py-4 sm:px-6">
          <div>
            <h3 className="font-admin text-base font-bold text-neg-ink">Daftar Pengajuan</h3>
            <p className="text-xs text-neg-ink-muted">
              {loading ? 'Memuat data...' : `${meta.total} pengajuan ditemukan`}
            </p>
          </div>
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <AdminButton type="submit" variant="soft" size="sm" leftIcon={<Search className="h-3.5 w-3.5" />}>
              Terapkan Filter
            </AdminButton>
          </form>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-neg-tint-2" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="Tidak ada data ditemukan"
            description="Coba sesuaikan kata kunci pencarian atau filter status."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-neg-ink/[0.07] bg-neg-surface-alt/70 text-[11px] font-bold uppercase tracking-wider text-neg-ink-muted">
                  <th className="px-5 py-3.5 sm:px-6">No. Pengajuan</th>
                  <th className="px-5 py-3.5 sm:px-6">Pemohon &amp; NIK</th>
                  <th className="px-5 py-3.5 sm:px-6">Kontak</th>
                  <th className="px-5 py-3.5 sm:px-6">Jenis Surat</th>
                  <th className="px-5 py-3.5 sm:px-6">Status</th>
                  <th className="px-5 py-3.5 sm:px-6">Tanggal</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neg-ink/[0.07] text-xs font-medium text-neg-ink-secondary">
                {data.map((item) => (
                  <tr key={item.id} className="transition hover:bg-neg-surface-alt/70">
                    <td className="whitespace-nowrap px-5 py-4 font-mono font-semibold text-neg-ink sm:px-6">
                      {item.nomorPengajuan}
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <p className="font-semibold text-neg-ink">{item.nama}</p>
                      <p className="font-mono text-[10px] text-neg-ink-muted">{item.nik}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-neg-ink-muted sm:px-6">
                      {item.noHp}
                    </td>
                    <td className="max-w-[220px] px-5 py-4 text-neg-ink-secondary sm:px-6">
                      {getJenisSuratLabel(item.jenisSurat)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-neg-ink-muted sm:px-6">
                      {new Date(item.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right sm:px-6">
                      <Link
                        href={`/admin/pengajuan/${item.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-neg-ink/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-neg-ink-secondary transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && data.length > 0 ? (
          <div className="flex flex-col gap-3 border-t border-neg-ink/[0.07] px-5 py-4 text-xs text-neg-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              Menampilkan{' '}
              <span className="font-mono font-semibold text-neg-ink">
                {(meta.page - 1) * meta.pageSize + 1}–{Math.min(meta.page * meta.pageSize, meta.total)}
              </span>{' '}
              dari <span className="font-mono font-semibold text-neg-ink">{meta.total}</span>{' '}
              pengajuan
            </p>
            <div className="flex items-center gap-2">
              <AdminButton
                variant="outline"
                size="sm"
                onClick={() => goToPage(meta.page - 1)}
                disabled={meta.page <= 1}
                leftIcon={<ChevronLeft className="h-4 w-4" />}
              >
                Sebelumnya
              </AdminButton>
              <span className="px-1 font-mono font-semibold text-neg-ink-secondary">
                {meta.page} / {meta.totalPages}
              </span>
              <AdminButton
                variant="outline"
                size="sm"
                onClick={() => goToPage(meta.page + 1)}
                disabled={meta.page >= meta.totalPages}
                rightIcon={<ChevronRight className="h-4 w-4" />}
              >
                Berikutnya
              </AdminButton>
            </div>
          </div>
        ) : null}
      </AdminCard>
    </div>
  );
}
