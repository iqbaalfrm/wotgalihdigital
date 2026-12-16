'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Inbox, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { getJenisSuratLabel } from '@/lib/surat-label';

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
        const res = await fetch('/api/admin/pengajuan?pageSize=5');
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

  const statusRows = [
    { key: 'diajukan', label: 'Diajukan', count: stats.diajukan, color: 'bg-ochre' },
    { key: 'diproses', label: 'Diproses', count: stats.diproses, color: 'bg-ocean-mid' },
    { key: 'disetujui', label: 'Disetujui', count: stats.disetujui, color: 'bg-sea-green' },
    { key: 'ditolak', label: 'Ditolak', count: stats.ditolak, color: 'bg-coral' },
    { key: 'selesai', label: 'Selesai', count: stats.selesai, color: 'bg-ocean-dark' },
  ];

  const total = Math.max(stats.total, 1);
  const pending = stats.diajukan + stats.diproses;
  const completionRate =
    stats.total > 0
      ? Math.round(((stats.disetujui + stats.selesai) / stats.total) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header className="flex flex-col gap-4 border-b border-ocean-mid/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ocean-mid">
            Panel Perangkat Desa
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ocean-dark sm:text-4xl">
            Ringkasan Pelayanan
          </h1>
          <p className="mt-2 text-sm text-ocean-mid">
            Pantau permohonan warga dan tindak lanjuti tepat waktu.
          </p>
        </div>
        <ButtonLink
          href="/admin/pengajuan"
          variant="primary"
          size="md"
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Buka Tabel Pengajuan
        </ButtonLink>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-ocean-mid/15 bg-white p-6 sm:p-8 lg:col-span-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ocean-mid">
                Total Masuk
              </p>
              <p className="mt-2 font-serif text-5xl font-semibold text-ocean-dark">
                {loading ? '—' : stats.total}
              </p>
              <p className="mt-1 text-xs text-ocean-mid">pengajuan tercatat</p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-sea-light px-3 py-1 text-xs font-semibold text-sea-green">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              {completionRate}% selesai/disetujui
            </div>
          </div>

          <div className="mt-8 space-y-3">
            {statusRows.map((row) => (
              <div
                key={row.key}
                className="grid grid-cols-[88px_1fr_40px] items-center gap-3 text-xs"
              >
                <span className="text-ocean-mid">{row.label}</span>
                <div className="h-2 overflow-hidden rounded-full bg-sand">
                  <div
                    className={`h-full rounded-full ${row.color}`}
                    style={{ width: `${(row.count / total) * 100}%` }}
                  />
                </div>
                <span className="text-right font-mono text-ocean-dark">
                  {loading ? '—' : row.count}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-ochre/30 bg-sand-light p-6 sm:p-8 lg:col-span-4">
          <div className="flex items-center gap-2 text-ochre">
            <Inbox className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <p className="font-mono text-[10px] uppercase tracking-[0.2em]">
              Perlu Tindakan
            </p>
          </div>
          <p className="mt-4 font-serif text-5xl font-semibold text-ocean-dark">
            {loading ? '—' : pending}
          </p>
          <p className="mt-1 text-xs text-ocean-mid">
            pengajuan menunggu verifikasi
          </p>

          <div className="mt-6 space-y-2 border-t border-ocean-mid/15 pt-4 text-xs text-ocean-mid">
            <div className="flex justify-between">
              <span>Diajukan</span>
              <span className="font-mono text-ocean-dark">{stats.diajukan}</span>
            </div>
            <div className="flex justify-between">
              <span>Diproses</span>
              <span className="font-mono text-ocean-dark">{stats.diproses}</span>
            </div>
          </div>

          <ButtonLink
            href="/admin/pengajuan"
            variant="outline"
            size="sm"
            className="mt-6 w-full justify-between"
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Tindak lanjuti
          </ButtonLink>
        </section>
      </div>

      <section className="rounded-xl border border-ocean-mid/15 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ocean-mid/10 px-5 py-4">
          <div>
            <h2 className="font-serif text-lg font-semibold text-ocean-dark">
              Pengajuan Terbaru
            </h2>
            <p className="text-xs text-ocean-mid">5 permohonan terakhir</p>
          </div>
          <Link
            href="/admin/pengajuan"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ochre hover:underline"
          >
            Lihat semua
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="p-5">
            <div className="h-24 animate-pulse rounded-lg bg-sand" />
          </div>
        ) : recentList.length === 0 ? (
          <p className="p-8 text-center text-xs text-ocean-mid">
            Belum ada pengajuan masuk.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-ocean-mid/10 bg-sand-light/60 font-mono text-[10px] uppercase tracking-wider text-ocean-mid">
                <tr>
                  <th className="px-5 py-3">Nomor</th>
                  <th className="px-5 py-3">Pemohon</th>
                  <th className="px-5 py-3">Jenis</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-mid/10">
                {recentList.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-sand-light/60"
                  >
                    <td className="px-5 py-3 font-mono font-semibold text-ocean-dark">
                      {item.nomorPengajuan}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-ocean-dark">{item.nama}</p>
                      <p className="font-mono text-[10px] text-ocean-mid">
                        {item.nik}
                      </p>
                    </td>
                    <td className="px-5 py-3 capitalize text-ocean-mid">
                      {getJenisSuratLabel(item.jenisSurat)}
                    </td>
                    <td className="px-5 py-3">
                      <Badge status={item.status} size="sm" />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/pengajuan/${item.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-ochre hover:underline"
                      >
                        Detail
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
