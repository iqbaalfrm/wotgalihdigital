'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  User,
  CreditCard,
  Phone,
  MapPin,
  Send,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Printer,
  Paperclip,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { getLampiranFileName } from '@/lib/files';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StepperDermaga } from '@/components/ui/StepperDermaga';
import { STATUS_LIST, JENIS_SURAT_OPTIONS } from '@/lib/validations';

export default function AdminPengajuanDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Status Update Form State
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
    } catch (err) {
      setError('Gagal memuat detail pengajuan');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchDetail();
    }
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
        fetchDetail(); // Reload detail to reflect new status & riwayat history
      }
    } catch (err) {
      setUpdateMsg({ type: 'error', text: 'Terjadi gangguan koneksi jaringan' });
    } finally {
      setUpdating(false);
    }
  };

  const getJenisLabel = (code: string) => {
    const item = JENIS_SURAT_OPTIONS.find((o) => o.id === code);
    return item ? item.label : code;
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-ocean-mid">
        Memuat detail pengajuan surat...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto py-12 space-y-4 text-center">
        <div className="p-6 rounded-xl bg-coral-soft text-coral border border-coral/30">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          <p className="font-bold">{error || 'Data tidak ditemukan'}</p>
        </div>
        <ButtonLink
          href="/admin/pengajuan"
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Kembali ke Daftar Pengajuan
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between">
        <ButtonLink
          href="/admin/pengajuan"
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Kembali ke Tabel
        </ButtonLink>
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink
            href={`/admin/pengajuan/${data.id}/cetak`}
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            size="sm"
            leftIcon={<Printer className="h-4 w-4" />}
          >
            Cetak Surat
          </ButtonLink>
          <Badge status={data.status} size="md" />
        </div>
      </div>

      {/* Main Details Card */}
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-ocean-mid/15 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-ocean-mid/10 gap-2">
          <div>
            <span className="text-xs text-ocean-mid font-mono uppercase tracking-wider block">
              Detail Pengajuan Surat
            </span>
            <h1 className="font-mono text-2xl sm:text-3xl font-extrabold text-ocean-dark">
              {data.nomorPengajuan}
            </h1>
          </div>
          <div className="text-xs text-ocean-mid">
            Dibuat pada:{' '}
            <span className="font-semibold text-ocean-dark">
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

        {/* Applicant Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-base text-ocean-dark border-b border-ocean-mid/10 pb-2">
              Identitas Pemohon
            </h3>
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
                <div>
                  <span className="text-ocean-mid text-xs block">Nama Pemohon:</span>
                  <span className="font-bold text-ocean-dark">{data.nama}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CreditCard className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
                <div>
                  <span className="text-ocean-mid text-xs block">NIK KTP:</span>
                  <span className="font-mono font-bold text-ocean-dark">{data.nik}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
                <div>
                  <span className="text-ocean-mid text-xs block">No. WhatsApp/HP:</span>
                  <a
                    href={`https://wa.me/${String(data.noHp)
                      .replace(/\D/g, '')
                      .replace(/^0/, '62')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Hubungi pemohon via WhatsApp"
                    className="font-mono text-sea-green hover:underline"
                  >
                    {data.noHp}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
                <div>
                  <span className="text-ocean-mid text-xs block">Alamat Domisili:</span>
                  <span className="text-ocean-dark">{data.alamat || 'Tidak diisi'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-serif font-bold text-base text-ocean-dark border-b border-ocean-mid/10 pb-2">
              Informasi Permohonan Surat
            </h3>
            <div className="space-y-3 text-xs sm:text-sm">
              <div>
                <span className="text-ocean-mid text-xs block">Jenis Surat Dituju:</span>
                <span className="font-bold text-ochre text-base block">
                  {getJenisLabel(data.jenisSurat)}
                </span>
              </div>

              <div>
                <span className="text-ocean-mid text-xs block">Keperluan / Alasan:</span>
                <div className="mt-1 whitespace-pre-line rounded-xl border border-ochre/20 bg-sand p-3 text-xs italic text-ocean-dark">
                  &quot;{data.keperluan}&quot;
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lampiran Persyaratan */}
      <div className="rounded-xl border border-ocean-mid/15 bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3 border-b border-ocean-mid/10 pb-4">
          <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-ocean-dark">
            <Paperclip className="h-5 w-5 text-ochre" aria-hidden="true" />
            Lampiran Persyaratan
          </h2>
          <span className="text-xs text-ocean-mid">
            {data.lampiran?.length ?? 0} berkas
          </span>
        </div>

        {data.lampiran?.length ? (
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.lampiran.map((file: { path: string; url: string | null }) => (
              <li
                key={file.path}
                className="flex items-center justify-between gap-3 rounded-xl border border-ocean-mid/15 bg-sand-light/60 px-3 py-2 text-xs"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <FileText
                    className="h-4 w-4 shrink-0 text-ocean-mid"
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium text-ocean-dark">
                    {getLampiranFileName(file.path)}
                  </span>
                </span>
                {file.url ? (
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-sea-green hover:underline"
                  >
                    Buka
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="shrink-0 text-[11px] text-ocean-mid">
                    Tidak tersedia
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-xs text-ocean-mid">
            Warga tidak mengunggah lampiran.
          </p>
        )}

        {data.lampiran?.some((file: { url: string | null }) => !file.url) && (
          <p className="mt-3 text-[11px] text-coral">
            Sebagian lampiran tidak dapat ditampilkan. Periksa konfigurasi
            Supabase Storage.
          </p>
        )}
      </div>

      {/* Stepper Dermaga Preview */}
      <StepperDermaga currentStatus={data.status} riwayat={data.riwayat} />

      {/* Form Update Status Perangkat Desa */}
      <div className="space-y-6 rounded-xl border border-ochre/30 bg-white p-6 sm:p-8">
        <div className="pb-4 border-b border-ocean-mid/10">
          <h2 className="font-serif text-xl font-bold text-ocean-dark flex items-center gap-2">
            <Send className="w-5 h-5 text-ochre" /> Panel Perubahan Status Pengajuan
          </h2>
          <p className="text-xs text-ocean-mid mt-0.5">
            Ubah status permohonan dan tambahkan catatan resmi perangkat desa. Setiap perubahan akan secara otomatis menambahkan entri baru di RiwayatStatus.
          </p>
        </div>

        {updateMsg && (
          <div
            className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              updateMsg.type === 'success'
                ? 'bg-sea-light text-sea-green border border-sea-green/30'
                : 'bg-coral-soft text-coral border border-coral/30'
            }`}
          >
            {updateMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <XCircle className="w-4 h-4" />
            )}
            <span>{updateMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleUpdateStatus} className="space-y-6">
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-ocean-dark">
              Pilih Status Terbaru <span className="text-coral">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {STATUS_LIST.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStatus(st.id)}
                  className={`p-3 rounded-xl border text-center text-xs font-semibold transition-all ${
                    selectedStatus === st.id
                      ? 'bg-ocean-dark text-sand border-ochre-bright ring-2 ring-ochre-bright'
                      : 'bg-white hover:bg-sand text-ocean-dark border-ocean-mid/20'
                  }`}
                >
                  <span className="capitalize block">{st.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-ocean-dark">
              Catatan Perangkat Desa / Alasan (Opsional)
            </label>
            <textarea
              rows={3}
              placeholder="Contoh: Dokumen disetujui, silakan ambil di Balai Desa dengan membawa KTP asli... ATAU Foto KTP kurang jelas..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full rounded-xl border border-ocean-mid/20 p-3 text-sm text-ocean-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-mid"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            variant="primary"
            isLoading={updating}
            leftIcon={<Send className="w-4 h-4" />}
            className="w-full sm:w-auto shadow-lg shadow-ochre/20"
          >
            Simpan Perubahan Status & Buat Riwayat
          </Button>
        </form>
      </div>
    </div>
  );
}
