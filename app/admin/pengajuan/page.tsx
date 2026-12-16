'use client';

import React, { useEffect, useState } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  FileText,
  Download,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Input } from '@/components/ui/Input';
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

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [jenisFilter, setJenisFilter] = useState('all');
  const [sort, setSort] = useState('createdAt_desc');

  // Pagination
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
    // loadPengajuan bergantung pada state filter/page; sengaja tidak dimasukkan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, jenisFilter, sort, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page === 1) {
      loadPengajuan();
    } else {
      setPage(1);
    }
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleJenisChange = (value: string) => {
    setJenisFilter(value);
    setPage(1);
  };

  const handleSortChange = (value: string) => {
    setSort(value);
    setPage(1);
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
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-ocean-mid/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ocean-mid">
            Panel Perangkat Desa
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-ocean-dark sm:text-3xl">
            Kelola Pengajuan Surat
          </h1>
          <p className="mt-1 text-xs text-ocean-mid sm:text-sm">
            Daftar permohonan administrasi warga Desa Wotgalih
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink
            href={exportHref}
            variant="outline"
            size="sm"
            leftIcon={<Download className="h-4 w-4" />}
            prefetch={false}
          >
            Export CSV
          </ButtonLink>
          <Button
            variant="outline"
            size="sm"
            onClick={loadPengajuan}
            leftIcon={
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            }
          >
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="space-y-4 rounded-xl border border-ocean-mid/15 bg-white p-4 sm:p-6">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            placeholder="Cari Nama, NIK, atau Nomor (WGL-)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            aria-label="Cari pengajuan"
          />

          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            aria-label="Filter status"
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <option value="all">Semua Status</option>
            <option value="diajukan">Diajukan</option>
            <option value="diproses">Diproses</option>
            <option value="disetujui">Disetujui</option>
            <option value="ditolak">Ditolak</option>
            <option value="selesai">Selesai</option>
          </select>

          <select
            value={jenisFilter}
            onChange={(e) => handleJenisChange(e.target.value)}
            aria-label="Filter jenis surat"
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <option value="all">Semua Jenis Surat</option>
            {getJenisSuratFilterOptions().map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            aria-label="Urutkan pengajuan"
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <option value="createdAt_desc">Terbaru</option>
            <option value="createdAt_asc">Terlama</option>
            <option value="nama_asc">Nama A-Z</option>
            <option value="nama_desc">Nama Z-A</option>
          </select>
        </form>
      </div>

      {/* Data Table Card */}
      <div className="overflow-hidden rounded-xl border border-ocean-mid/15 bg-white">
        {loading ? (
          <div className="py-16 text-center text-sm text-ocean-mid">Memuat daftar pengajuan...</div>
        ) : data.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <FileText className="mx-auto h-10 w-10 text-ocean-mid" />
            <p className="font-serif font-bold text-ocean-dark">Tidak ada data ditemukan</p>
            <p className="text-xs text-ocean-mid">
              Coba sesuaikan kata kunci pencarian atau filter status.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-ocean-mid/10 bg-sand-light/60 font-mono text-[10px] uppercase tracking-wider text-ocean-mid">
                <tr>
                  <th className="py-4 px-4">No. Pengajuan</th>
                  <th className="py-4 px-4">Pemohon & NIK</th>
                  <th className="py-4 px-4">Kontak No. HP</th>
                  <th className="py-4 px-4">Jenis Surat</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4">Tgl Dibuat</th>
                  <th className="py-4 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-mid/10">
                {data.map((item) => (
                  <tr key={item.id} className="hover:bg-sand-light/50 transition-colors">
                    <td className="py-4 px-4 font-mono font-bold text-ocean-dark">
                      {item.nomorPengajuan}
                    </td>
                    <td className="py-4 px-4 space-y-0.5">
                      <p className="font-bold text-ocean-dark">{item.nama}</p>
                      <p className="font-mono text-[11px] text-ocean-mid">NIK: {item.nik}</p>
                    </td>
                    <td className="py-4 px-4 font-mono text-ocean-mid">{item.noHp}</td>
                    <td className="py-4 px-4 text-ocean-dark font-medium capitalize">
                      {getJenisSuratLabel(item.jenisSurat)}
                    </td>
                    <td className="py-4 px-4">
                      <Badge status={item.status} size="sm" />
                    </td>
                    <td className="py-4 px-4 text-xs text-ocean-mid whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <ButtonLink
                        href={`/admin/pengajuan/${item.id}`}
                        variant="outline"
                        size="sm"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                      >
                        Detail
                      </ButtonLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && data.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-ocean-mid/10 px-4 py-3 text-xs text-ocean-mid sm:flex-row sm:items-center sm:justify-between">
            <p>
              Menampilkan{' '}
              <span className="font-mono text-ocean-dark">
                {(meta.page - 1) * meta.pageSize + 1}–
                {Math.min(meta.page * meta.pageSize, meta.total)}
              </span>{' '}
              dari <span className="font-mono text-ocean-dark">{meta.total}</span>{' '}
              pengajuan
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(meta.page - 1)}
                disabled={meta.page <= 1}
                leftIcon={<ChevronLeft className="h-4 w-4" />}
              >
                Sebelumnya
              </Button>
              <span className="font-mono text-ocean-dark">
                Hal {meta.page} / {meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(meta.page + 1)}
                disabled={meta.page >= meta.totalPages}
                rightIcon={<ChevronRight className="h-4 w-4" />}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
