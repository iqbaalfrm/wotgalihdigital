'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Inbox,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    total: 0,
    diajukan: 0,
    diproses: 0,
    disetujui: 0,
    ditolak: 0,
    selesai: 0,
  });
  const [recentList, setRecentList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/admin/pengajuan');
        const json = await res.json();
        if (json.success) {
          setStats(json.stats);
          setRecentList(json.data.slice(0, 5));
        }
      } catch (err) {
        console.error('Failed loading admin dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const statCards = [
    {
      title: 'Total Masuk',
      count: stats.total,
      bg: 'bg-white',
      border: 'border-ocean-mid/20',
      text: 'text-ocean-dark',
      icon: FileText,
    },
    {
      title: 'Perlu Diproses',
      count: stats.diajukan,
      bg: 'bg-sand/60',
      border: 'border-ochre/40',
      text: 'text-ochre',
      icon: Inbox,
    },
    {
      title: 'Sedang Verifikasi',
      count: stats.diproses,
      bg: 'bg-ocean-soft',
      border: 'border-ocean-mid/30',
      text: 'text-ocean-mid',
      icon: Clock,
    },
    {
      title: 'Disetujui',
      count: stats.disetujui,
      bg: 'bg-sea-light',
      border: 'border-sea-green/30',
      text: 'text-sea-green',
      icon: CheckCircle2,
    },
    {
      title: 'Ditolak',
      count: stats.ditolak,
      bg: 'bg-coral-soft',
      border: 'border-coral/30',
      text: 'text-coral',
      icon: XCircle,
    },
    {
      title: 'Selesai / Diambil',
      count: stats.selesai,
      bg: 'bg-sea-green/10',
      border: 'border-sea-green/40',
      text: 'text-sea-green',
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-ocean-dark text-sand p-6 sm:p-8 rounded-3xl shadow-lg border border-ocean-mid/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-ochre uppercase tracking-wider block">
            Dashboard Pengelolaan Surat Desa Wotgalih
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sand mt-1">
            Ringkasan Statistik Pelayanan
          </h1>
          <p className="text-xs sm:text-sm text-sand-dark/80 mt-1">
            Pantau dan tindak lanjuti permohonan warga secara tepat waktu.
          </p>
        </div>
        <Link href="/admin/pengajuan">
          <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Buka Tabel Pengajuan
          </Button>
        </Link>
      </div>

      {/* Stats Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div
              key={i}
              className={`${c.bg} p-5 rounded-2xl border ${c.border} shadow-coastal space-y-2`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ocean-dark/70">{c.title}</span>
                <Icon className={`w-4 h-4 ${c.text}`} />
              </div>
              <p className={`font-mono text-2xl sm:text-3xl font-extrabold ${c.text}`}>
                {loading ? '-' : c.count}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent Applications Needing Action */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-ocean-mid/10">
          <div>
            <h2 className="font-serif text-lg font-bold text-ocean-dark">
              Pengajuan Terbaru Masuk
            </h2>
            <p className="text-xs text-ocean-mid/70">
              Daftar 5 permohonan surat paling akhir yang dikirimkan warga Wotgalih
            </p>
          </div>
          <Link href="/admin/pengajuan" className="text-xs font-bold text-ochre hover:underline flex items-center gap-1">
            Lihat Semua ({stats.total}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-ocean-mid">Memuat data pengajuan...</div>
        ) : recentList.length === 0 ? (
          <div className="py-12 text-center text-xs text-ocean-mid">Belum ada pengajuan masuk.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-sand-light text-ocean-dark font-serif font-bold uppercase text-[11px] border-b border-ocean-mid/10">
                <tr>
                  <th className="py-3 px-4">No. Pengajuan</th>
                  <th className="py-3 px-4">Nama Pemohon</th>
                  <th className="py-3 px-4">NIK</th>
                  <th className="py-3 px-4">Jenis Surat</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-mid/10">
                {recentList.map((item) => (
                  <tr key={item.id} className="hover:bg-sand-light/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-ocean-dark">
                      {item.nomorPengajuan}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-ocean-dark">{item.nama}</td>
                    <td className="py-3.5 px-4 font-mono text-ocean-mid/70">{item.nik}</td>
                    <td className="py-3.5 px-4 text-ocean-mid capitalize">
                      {item.jenisSurat.replace('_', ' ')}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={item.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link href={`/admin/pengajuan/${item.id}`}>
                        <Button variant="outline" size="sm">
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
