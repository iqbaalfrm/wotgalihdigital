'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  User,
  CreditCard,
  Phone,
  MapPin,
  FileText,
  Clock,
  Send,
  AlertCircle,
  CheckCircle2,
  XCircle,
  History,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { StepperDermaga } from '@/components/ui/StepperDermaga';
import { STATUS_LIST, JENIS_SURAT_OPTIONS } from '@/lib/validations';

export default function AdminPengajuanDetailPage() {
  const params = useParams();
  const router = useRouter();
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

  const fetchDetail = async () => {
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
    } font-medium:
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDetail();
    }
  }, [id]);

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
        <div className="p-6 rounded-2xl bg-coral-soft text-coral border border-coral/30">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          <p className="font-bold">{error || 'Data tidak ditemukan'}</p>
        </div>
        <Link href="/admin/pengajuan">
          <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Kembali ke Daftar Pengajuan
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between">
        <Link href="/admin/pengajuan">
          <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Kembali ke Tabel
          </Button>
        </Link>
        <Badge status={data.status} size="md" />
      </div>

      {/* Main Details Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-ocean-mid/10 gap-2">
          <div>
            <span className="text-xs text-ocean-mid font-mono uppercase tracking-wider block">
              Detail Pengajuan Surat
            </span>
            <h1 className="font-mono text-2xl sm:text-3xl font-extrabold text-ocean-dark">
              {data.nomorPengajuan}
            </h1>
          </div>
          <div className="text-xs text-ocean-mid/70">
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
                  <span className="text-ocean-mid/70 text-xs block">Nama Pemohon:</span>
                  <span className="font-bold text-ocean-dark">{data.nama}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CreditCard className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
                <div>
                  <span className="text-ocean-mid/70 text-xs block">NIK KTP:</span>
                  <span className="font-mono font-bold text-ocean-dark">{data.nik}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
                <div>
                  <span className="text-ocean-mid/70 text-xs block">No. WhatsApp/HP:</span>
                  <span className="font-mono text-ocean-dark">{data.noHp}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
                <div>
                  <span className="text-ocean-mid/70 text-xs block">Alamat Domisili:</span>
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
                <span className="text-ocean-mid/70 text-xs block">Jenis Surat Dituju:</span>
                <span className="font-bold text-ochre text-base block">
                  {getJenisLabel(data.jenisSurat)}
                </span>
              </div>

              <div>
                <span className="text-ocean-mid/70 text-xs block">Keperluan / Alasan:</span>
                <div className="bg-sand p-3 rounded-xl border border-ochre/20 text-ocean-dark italic text-xs mt-1">
                  &quot;{data.keperluan}&quot;
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stepper Dermaga Preview */}
      <StepperDermaga currentStatus={data.status} riwayat={data.riwayat} />

      {/* Form Update Status Perangkat Desa */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-ochre/40 shadow-xl space-y-6">
        <div className="pb-4 border-b border-ocean-mid/10">
          <h2 className="font-serif text-xl font-bold text-ocean-dark flex items-center gap-2">
            <Send className="w-5 h-5 text-ochre" /> Panel Perubahan Status Pengajuan
          </h2>
          <p className="text-xs text-ocean-mid/80 mt-0.5">
            Ubah status permohonan dan tambahkan catatan resmi perangkat desa. Setiap perubahan akan secara otomatis menambahkan entri baru di RiwayatStatus.
          </p>
        </div>

        {updateMsg && (
          <div
            className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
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
                  className={`p-3 rounded-2xl border text-center text-xs font-semibold transition-all ${
                    selectedStatus === st.id
                      ? 'bg-ocean-dark text-sand border-ochre shadow-md ring-2 ring-ochre'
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
