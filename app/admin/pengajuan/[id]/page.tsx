'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  MapPin,
  Paperclip,
  Phone,
  Printer,
  Send,
  User,
  XCircle,
} from 'lucide-react';
import { AdminAlert, AdminButton, AdminCard, StatusBadge } from '@/components/admin/ui';
import { getLampiranFileName } from '@/lib/files';
import { STATUS_LIST } from '@/lib/validations';
import { getJenisSuratLabel } from '@/lib/surat-label';

const FLOW = ['diajukan', 'diproses', 'disetujui', 'selesai'];

function rankStatus(status: string) {
  return FLOW.indexOf(status);
}

export default function AdminPengajuanDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [catatan, setCatatan] = useState<string>('');
  const [updating, setUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/pengajuan/${id}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Data tidak ditemukan');
      } else {
        setData(json.data);
        setSelectedStatus(json.data.status);
      }
    } catch {
      setError('Gagal memuat detail pengajuan');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchDetail();
  }, [id, fetchDetail]);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateMsg(null);
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/pengajuan/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: selectedStatus,
          catatan: catatan.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setUpdateMsg({ type: 'error', text: json.error || 'Gagal mengubah status' });
      } else {
        setUpdateMsg({ type: 'success', text: json.message || 'Status berhasil diperbarui' });
        setCatatan('');
        fetchDetail();
      }
    } catch {
      setUpdateMsg({ type: 'error', text: 'Terjadi gangguan koneksi jaringan' });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-28 animate-pulse rounded-2xl bg-white" />
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-2xl bg-white lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-10 text-center">
        <AdminAlert type="error">
          <p className="font-semibold">Gagal memuat pengajuan</p>
          <p className="mt-0.5">{error || 'Data tidak ditemukan'}</p>
        </AdminAlert>
        <Link
          href="/admin/pengajuan"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar pengajuan
        </Link>
      </div>
    );
  }

  const riwayat = [...(data.riwayat || [])].sort(
    (a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  const currentRank = rankStatus(data.status);

  return (
    <div className="space-y-6">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/pengajuan"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Tabel
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/pengajuan/${data.id}/cetak`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Cetak Surat
          </Link>
          <StatusBadge status={data.status} className="px-3 py-1.5 text-xs" />
        </div>
      </div>

      {/* Summary header */}
      <AdminCard className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
              Detail Pengajuan Surat
            </p>
            <h1 className="mt-1 font-admin font-mono text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {data.nomorPengajuan}
            </h1>
          </div>
          <div className="text-xs text-slate-500">
            Dibuat pada{' '}
            <span className="font-semibold text-slate-800">
              {new Date(data.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>
      </AdminCard>

      {/* Identity + request info */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <AdminCard className="p-5 sm:p-6 lg:col-span-3">
          <h3 className="font-admin mb-4 border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
            Identitas Pemohon
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <User className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Nama Pemohon
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">{data.nama}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <CreditCard className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  NIK KTP
                </p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">{data.nik}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  WhatsApp / HP
                </p>
                <a
                  href={`https://wa.me/${String(data.noHp)
                    .replace(/\D/g, '')
                    .replace(/^0/, '62')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 font-mono text-sm font-semibold text-brand-600 hover:underline"
                >
                  {data.noHp}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Alamat Domisili
                </p>
                <p className="mt-0.5 text-sm text-slate-800">{data.alamat || 'Tidak diisi'}</p>
              </div>
            </div>
          </div>
        </AdminCard>

        <AdminCard className="p-5 sm:p-6 lg:col-span-2">
          <h3 className="font-admin mb-4 border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
            Informasi Permohonan
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Jenis Surat Dituju
              </p>
              <p className="mt-1 text-sm font-bold text-brand-700">
                {getJenisSuratLabel(data.jenisSurat)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Keperluan / Alasan
              </p>
              <div className="mt-1.5 whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                {data.keperluan}
              </div>
            </div>
          </div>
        </AdminCard>
      </div>

      {/* Lampiran */}
      <AdminCard className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="font-admin flex items-center gap-2 text-base font-bold text-slate-900">
            <Paperclip className="h-4 w-4 text-brand-600" />
            Lampiran Persyaratan
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            {data.lampiran?.length ?? 0} berkas
          </span>
        </div>
        {data.lampiran?.length ? (
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.lampiran.map((file: { path: string; url: string | null }) => (
              <li
                key={file.path}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate font-medium text-slate-800">
                    {getLampiranFileName(file.path)}
                  </span>
                </span>
                {file.url ? (
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand-600 hover:underline"
                  >
                    Buka
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="shrink-0 text-[11px] text-slate-400">Tidak tersedia</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-xs text-slate-500">Warga tidak mengunggah lampiran.</p>
        )}
        {data.lampiran?.some((file: { url: string | null }) => !file.url) ? (
          <p className="mt-3 text-[11px] text-amber-600">
            Sebagian lampiran tidak dapat ditampilkan. Periksa konfigurasi Supabase Storage.
          </p>
        ) : null}
      </AdminCard>

      {/* Progress + history */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <AdminCard className="p-5 sm:p-6 lg:col-span-2">
          <h3 className="font-admin mb-4 border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
            Tahapan Proses
          </h3>
          <ol className="space-y-3">
            {FLOW.map((st, idx) => {
              const active = data.status === 'ditolak' ? idx === 0 : idx <= currentRank;
              const isCurrent = data.status === st;
              return (
                <li key={st} className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                      active
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-slate-200 bg-white text-slate-400'
                    } ${isCurrent ? 'ring-4 ring-brand-100' : ''}`}
                  >
                    {idx + 1}
                  </span>
                  <div>
                    <p className={`text-sm font-semibold ${active ? 'text-slate-900' : 'text-slate-400'}`}>
                      {STATUS_LIST.find((s) => s.id === st)?.label || st}
                    </p>
                    <p className="text-xs text-slate-500">
                      {STATUS_LIST.find((s) => s.id === st)?.desc}
                    </p>
                  </div>
                </li>
              );
            })}
            {data.status === 'ditolak' ? (
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
                  <XCircle className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-red-700">Ditolak</p>
                  <p className="text-xs text-red-600">Pengajuan tidak memenuhi syarat</p>
                </div>
              </li>
            ) : null}
          </ol>
        </AdminCard>

        <AdminCard className="p-5 sm:p-6 lg:col-span-3">
          <h3 className="font-admin mb-4 border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
            Riwayat Perubahan Status
          </h3>
          {riwayat.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada riwayat.</p>
          ) : (
            <ol className="space-y-4">
              {riwayat.map((item: any, idx: number) => (
                <li key={item.id} className="relative flex gap-3 pb-1">
                  {idx < riwayat.length - 1 ? (
                    <span className="absolute left-[5px] top-4 h-full w-px bg-slate-200" />
                  ) : null}
                  <span className="mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border-2 border-white bg-brand-600 shadow ring-2 ring-brand-100" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-[11px] text-slate-400">
                        {new Date(item.createdAt).toLocaleString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    {item.catatan ? (
                      <p className="mt-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
                        {item.catatan}
                      </p>
                    ) : null}
                    {item.diprosesOleh ? (
                      <p className="mt-1 text-[11px] text-slate-400">
                        Oleh {item.diprosesOleh}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </AdminCard>
      </div>

      {/* Update status form */}
      <AdminCard className="p-5 sm:p-6">
        <div className="mb-5 border-b border-slate-100 pb-4">
          <h2 className="font-admin flex items-center gap-2 text-base font-bold text-slate-900">
            <Send className="h-4 w-4 text-brand-600" />
            Ubah Status Pengajuan
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Setiap perubahan status otomatis dicatat ke riwayat pengajuan.
          </p>
        </div>

        {updateMsg ? (
          <AdminAlert type={updateMsg.type} className="mb-5">
            {updateMsg.text}
          </AdminAlert>
        ) : null}

        <form onSubmit={handleUpdateStatus} className="space-y-5">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700">
              Pilih Status Terbaru
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {STATUS_LIST.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStatus(st.id)}
                  className={`rounded-xl border px-3 py-3 text-center text-xs font-semibold transition ${
                    selectedStatus === st.id
                      ? 'border-brand-600 bg-brand-50 text-brand-700 ring-2 ring-brand-100'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="catatan"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              Catatan Perangkat Desa / Alasan
            </label>
            <textarea
              id="catatan"
              rows={3}
              placeholder="Contoh: Dokumen disetujui, silakan ambil di Balai Desa dengan membawa KTP asli..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
          </div>

          <AdminButton
            type="submit"
            size="lg"
            isLoading={updating}
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
          >
            Simpan Perubahan Status
          </AdminButton>
        </form>
      </AdminCard>
    </div>
  );
}
