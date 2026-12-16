'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Loader2,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  AdminButton,
  AdminCard,
  EmptyState,
  StatusBadge,
} from '@/components/admin/ui';
import { getJenisSuratLabel } from '@/lib/surat-label';
import {
  canManageKonten,
  canManagePengajuan,
  normalizeAdminRole,
} from '@/lib/roles';

type Stats = {
  total: number;
  diajukan: number;
  diproses: number;
  disetujui: number;
  ditolak: number;
  selesai: number;
};

const EMPTY_STATS: Stats = {
  total: 0,
  diajukan: 0,
  diproses: 0,
  disetujui: 0,
  ditolak: 0,
  selesai: 0,
};

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const role = normalizeAdminRole((session?.user as any)?.role);
  const userName = session?.user?.name || 'Perangkat Desa';

  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [recentList, setRecentList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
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
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const completionRate =
    stats.total > 0
      ? Math.round(((stats.disetujui + stats.selesai) / stats.total) * 100)
      : 0;
  const pending = stats.diajukan + stats.diproses;
  const total = Math.max(stats.total, 1);

  const statusRows = useMemo(
    () => [
      { label: 'Diajukan', count: stats.diajukan, bar: 'bg-amber-500' },
      { label: 'Diproses', count: stats.diproses, bar: 'bg-neg-tint0' },
      { label: 'Disetujui', count: stats.disetujui, bar: 'bg-emerald-500' },
      { label: 'Selesai', count: stats.selesai, bar: 'bg-emerald-700' },
      { label: 'Ditolak', count: stats.ditolak, bar: 'bg-red-500' },
    ],
    [stats]
  );

  const canPengajuan = canManagePengajuan(role);
  const canKonten = canManageKonten(role);
  const primaryHref = canPengajuan ? '/admin/pengajuan' : '/admin/konten/berita';
  const primaryLabel = canPengajuan ? 'Kelola Pengajuan' : 'Kelola Berita';

  const cards = [
    {
      label: 'Total Pengajuan',
      value: stats.total,
      suffix: 'permohonan',
      icon: FileText,
      tone: 'bg-neg-tint text-neg-primary-dark',
      footer: 'Seluruh permohonan warga',
      footTone: 'text-neg-primary-dark',
      footIcon: TrendingUp,
    },
    {
      label: 'Menunggu Verifikasi',
      value: stats.diajukan,
      suffix: 'diajukan',
      icon: Inbox,
      tone: 'bg-amber-50 text-amber-600',
      footer: 'Perlu segera ditindaklanjuti',
      footTone: 'text-amber-600',
      footIcon: Clock,
    },
    {
      label: 'Sedang Diproses',
      value: stats.diproses,
      suffix: 'berjalan',
      icon: Loader2,
      tone: 'bg-teal-50 text-teal-600',
      footer: 'Dalam penanganan perangkat',
      footTone: 'text-teal-600',
      footIcon: ArrowUpRight,
    },
    {
      label: 'Selesai / Disetujui',
      value: stats.disetujui + stats.selesai,
      suffix: `${completionRate}% tuntas`,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
      footer: 'Surat siap diambil / diunduh',
      footTone: 'text-emerald-600',
      footIcon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-900 via-brand-800 to-navy-800 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:32px_32px] opacity-30" />
        <div className="pointer-events-none absolute -bottom-12 -right-10 h-64 w-64 rounded-full bg-brand-500/25 blur-2xl" />
        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-brand-200 backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span>Panel Admin Desa Wotgalih</span>
            </div>
            <h2 className="font-admin text-xl font-bold tracking-tight sm:text-2xl">
              Selamat Datang Kembali, {userName}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-white/75">
              Pantau permohonan surat warga dan kelola konten website Desa Wotgalih.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Data</span>
            </button>
            <Link
              href={primaryHref}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-brand-600"
            >
              <ArrowRight className="h-4 w-4" />
              <span>{primaryLabel}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Stat cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          const FootIcon = card.footIcon;
          return (
            <AdminCard key={card.label} className="p-5 transition duration-200 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-neg-ink-muted">
                  {card.label}
                </span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-3">
                <span className="font-admin text-2xl font-bold tracking-tight text-neg-ink">
                  {loading ? '—' : card.value}
                </span>
                <span className="ml-1 text-xs text-neg-ink-muted">{card.suffix}</span>
              </div>
              <div className={`mt-3 flex items-center border-t border-neg-ink/[0.07] pt-3 text-xs font-medium ${card.footTone}`}>
                <FootIcon className="mr-1 h-3.5 w-3.5" />
                <span>{card.footer}</span>
              </div>
            </AdminCard>
          );
        })}
      </section>

      {/* Breakdown + quick panel */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <AdminCard className="p-6 lg:col-span-2">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-admin text-base font-bold text-neg-ink">
                Distribusi Status Pengajuan
              </h3>
              <p className="text-xs text-neg-ink-muted">
                Ringkasan jumlah permohonan berdasarkan status terkini
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-neg-tint-2 px-2.5 py-1 text-[11px] font-semibold text-neg-ink-secondary">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              {completionRate}% selesai / disetujui
            </span>
          </div>

          <div className="space-y-4">
            {statusRows.map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-neg-ink-secondary">{row.label}</span>
                  <span className="font-mono font-semibold text-neg-ink">
                    {loading ? '—' : row.count}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-neg-tint-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${row.bar}`}
                    style={{ width: `${loading ? 0 : (row.count / total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-neg-ink/[0.07] pt-5 sm:grid-cols-3">
            <div className="rounded-xl bg-neg-surface-alt p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neg-ink-muted/70">
                Total
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-neg-ink">
                {loading ? '—' : stats.total}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-600">
                Perlu Tindakan
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-neg-ink">
                {loading ? '—' : pending}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                Selesai
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-neg-ink">
                {loading ? '—' : stats.disetujui + stats.selesai}
              </p>
            </div>
          </div>
        </AdminCard>

        <AdminCard className="flex flex-col justify-between p-6">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-admin flex items-center text-base font-bold text-neg-ink">
                <Inbox className="mr-2 h-4 w-4 text-brand-600" />
                Tindak Lanjut
              </h3>
              <span className="rounded-full bg-neg-tint-2 px-2 py-0.5 text-[10px] font-semibold text-neg-ink-secondary">
                Ringkas
              </span>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-neg-ink/[0.07] bg-neg-surface-alt p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neg-ink">Pengajuan Diajukan</span>
                  <span className="font-mono text-xs text-amber-600">{stats.diajukan}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-neg-ink-muted">
                  Menunggu verifikasi kelengkapan berkas oleh perangkat desa.
                </p>
              </div>
              <div className="rounded-xl border border-neg-ink/[0.07] bg-neg-surface-alt p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neg-ink">Sedang Diproses</span>
                  <span className="font-mono text-xs text-neg-primary-dark">{stats.diproses}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-neg-ink-muted">
                  Permohonan sedang ditinjau dan disiapkan suratnya.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-neg-ink/[0.07] pt-4">
            <p className="mb-2 text-xs font-bold text-neg-ink-secondary">Akses Cepat:</p>
            <div className="grid grid-cols-2 gap-2">
              {canPengajuan ? (
                <Link
                  href="/admin/pengajuan"
                  className="rounded-lg border border-neg-ink/10 bg-neg-surface-alt p-2.5 text-xs font-medium text-neg-ink-secondary transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                >
                  Kelola Pengajuan
                </Link>
              ) : null}
              {canKonten ? (
                <Link
                  href="/admin/konten/berita"
                  className="rounded-lg border border-neg-ink/10 bg-neg-surface-alt p-2.5 text-xs font-medium text-neg-ink-secondary transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                >
                  Kelola Berita
                </Link>
              ) : null}
              <Link
                href="/admin/pengaturan"
                className="rounded-lg border border-neg-ink/10 bg-neg-surface-alt p-2.5 text-xs font-medium text-neg-ink-secondary transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              >
                Pengaturan Akun
              </Link>
              <Link
                href="/"
                target="_blank"
                className="rounded-lg border border-neg-ink/10 bg-neg-surface-alt p-2.5 text-xs font-medium text-neg-ink-secondary transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              >
                Lihat Website
              </Link>
            </div>
          </div>
        </AdminCard>
      </section>

      {/* Recent table */}
      <AdminCard className="overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-neg-ink/[0.07] p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h3 className="font-admin text-base font-bold text-neg-ink">Pengajuan Terbaru</h3>
            <p className="text-xs text-neg-ink-muted">5 permohonan terakhir yang masuk</p>
          </div>
          {canPengajuan ? (
            <Link
              href="/admin/pengajuan"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
            >
              Lihat Semua
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            <div className="h-10 animate-pulse rounded-xl bg-neg-tint-2" />
            <div className="h-10 animate-pulse rounded-xl bg-neg-tint-2" />
            <div className="h-10 animate-pulse rounded-xl bg-neg-tint-2" />
          </div>
        ) : recentList.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="Belum ada pengajuan masuk"
            description="Pengajuan surat dari warga akan muncul di sini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-neg-ink/[0.07] bg-neg-surface-alt/70 text-[11px] font-bold uppercase tracking-wider text-neg-ink-muted">
                  <th className="px-5 py-3.5 sm:px-6">Nomor</th>
                  <th className="px-5 py-3.5 sm:px-6">Pemohon</th>
                  <th className="px-5 py-3.5 sm:px-6">Jenis Surat</th>
                  <th className="px-5 py-3.5 sm:px-6">Status</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neg-ink/[0.07] text-xs font-medium text-neg-ink-secondary">
                {recentList.map((item) => (
                  <tr key={item.id} className="transition hover:bg-neg-surface-alt/70">
                    <td className="whitespace-nowrap px-5 py-4 font-mono font-semibold text-neg-ink sm:px-6">
                      {item.nomorPengajuan}
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neg-tint-2 text-xs font-bold text-neg-ink-secondary">
                          {String(item.nama || 'W')
                            .split(' ')
                            .slice(0, 2)
                            .map((x: string) => x[0])
                            .join('')
                            .toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-neg-ink">{item.nama}</p>
                          <p className="font-mono text-[10px] text-neg-ink-muted">{item.nik}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-neg-ink-secondary sm:px-6">
                      {getJenisSuratLabel(item.jenisSurat)}
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      {canPengajuan ? (
                        <Link
                          href={`/admin/pengajuan/${item.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline"
                        >
                          Detail
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span className="text-[11px] text-neg-ink-muted/70">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
