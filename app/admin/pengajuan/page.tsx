'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Filter, RefreshCw, Eye, FileText, Phone, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { JENIS_SURAT_OPTIONS } from '@/lib/validations';

export default function AdminPengajuanPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [jenisFilter, setJenisFilter] = useState('all');

  const loadPengajuan = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (jenisFilter !== 'all') params.append('jenis', jenisFilter);

      const res = await fetch(`/api/admin/pengajuan?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error('Error fetching pengajuan data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPengajuan();
  }, [statusFilter, jenisFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadPengajuan();
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ocean-dark">
            Kelola Seluruh Pengajuan Surat
          </h1>
          <p className="text-xs sm:text-sm text-ocean-mid/80">
            Daftar permohonan administrasi warga Desa Wotgalih
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadPengajuan}
          leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
        >
          Refresh Data
        </Button>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-white p-6 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            placeholder="Cari Nama, NIK, atau Nomor (WGL-)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />

          <div className="space-y-1">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-ocean-mid/20 bg-white px-4 py-2.5 text-sm text-ocean-dark focus:outline-none focus:ring-2 focus:ring-ocean-mid"
            >
              <option value="all">-- Semua Status --</option>
              <option value="diajukan">Diajukan</option>
              <option value="diproses">Diproses</option>
              <option value="disetujui">Disetujui</option>
              <option value="ditolak">Ditolak</option>
              <option value="selesai">Selesai</option>
            </select>
          </div>

          <div className="space-y-1">
            <select
              value={jenisFilter}
              onChange={(e) => setJenisFilter(e.target.value)}
              className="w-full rounded-xl border border-ocean-mid/20 bg-white px-4 py-2.5 text-sm text-ocean-dark focus:outline-none focus:ring-2 focus:ring-ocean-mid"
            >
              <option value="all">-- Semua Jenis Surat --</option>
              {JENIS_SURAT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </form>
      </div>

      {/* Data Table Card */}
      <div className="bg-white rounded-3xl border border-ocean-mid/15 shadow-coastal overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-sm text-ocean-mid">Memuat daftar pengajuan...</div>
        ) : data.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <FileText className="w-10 h-10 text-ocean-mid/40 mx-auto" />
            <p className="font-serif font-bold text-ocean-dark">Tidak ada data ditemukan</p>
            <p className="text-xs text-ocean-mid/70">
              Coba sesuaikan kata kunci pencarian atau filter status.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-ocean-dark text-sand font-serif font-bold uppercase text-[11px]">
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
                      <p className="font-mono text-[11px] text-ocean-mid/70">NIK: {item.nik}</p>
                    </td>
                    <td className="py-4 px-4 font-mono text-ocean-mid">{item.noHp}</td>
                    <td className="py-4 px-4 text-ocean-dark font-medium capitalize">
                      {item.jenisSurat.replace('_', ' ')}
                    </td>
                    <td className="py-4 px-4">
                      <Badge status={item.status} size="sm" />
                    </td>
                    <td className="py-4 px-4 text-xs text-ocean-mid/70 whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <Link href={`/admin/pengajuan/${item.id}`}>
                        <Button variant="primary" size="sm" leftIcon={<Eye className="w-3.5 h-3.5" />}>
                          Detail & Process
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
