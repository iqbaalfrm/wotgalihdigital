'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, FileText, User, Calendar, ShieldCheck, AlertCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { StepperDermaga } from '@/components/ui/StepperDermaga';
import { JENIS_SURAT_OPTIONS } from '@/lib/validations';

function CekStatusContent() {
  const searchParams = useSearchParams();
  const initialNomor = searchParams.get('nomor') || '';

  const [inputNomor, setInputNomor] = useState(initialNomor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any | null>(null);

  const fetchStatus = async (nomorToFetch: string) => {
    if (!nomorToFetch.trim()) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch(`/api/pengajuan/${encodeURIComponent(nomorToFetch.trim())}`);
      const result = await res.json();

      if (!res.ok || !result.success) {
        setError(result.error || 'Data pengajuan tidak ditemukan.');
      } else {
        setData(result.data);
      }
    } catch (err) {
      setError('Terjadi kesalahan jaringan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialNomor) {
      fetchStatus(initialNomor);
    }
  }, [initialNomor]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStatus(inputNomor);
  };

  const getJenisSuratLabel = (id: string) => {
    const found = JENIS_SURAT_OPTIONS.find((opt) => opt.id === id);
    return found ? found.label : id;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-ocean-soft text-ocean-mid text-xs font-semibold">
          <Search className="w-4 h-4 text-ochre" />
          <span>Layanan Pelacakan Surat Mandiri</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ocean-dark">
          Cek Progres Pengajuan Surat
        </h1>
        <p className="text-sm text-ocean-mid/80 max-w-lg mx-auto">
          Masukkan nomor pengajuan unik Anda (contoh: <strong>WGL-2026-0001</strong>) untuk memantau tahapan verifikasi.
        </p>
      </div>

      {/* Input Search Form */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-ocean-mid/15 shadow-coastal">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Masukkan Kode Pengajuan (contoh: WGL-2026-0001)..."
              value={inputNomor}
              onChange={(e) => setInputNomor(e.target.value)}
              className="font-mono text-base uppercase"
              leftIcon={<Search className="w-5 h-5" />}
              required
            />
          </div>
          <Button
            type="submit"
            size="md"
            variant="primary"
            isLoading={loading}
            leftIcon={<Search className="w-4 h-4" />}
            className="sm:w-36 shadow-md shadow-ochre/20"
          >
            Cari Status
          </Button>
        </form>

        {/* Shortcut Quick Test Pills */}
        <div className="mt-4 pt-3 border-t border-ocean-mid/10 flex flex-wrap items-center gap-2 text-xs text-ocean-mid/70">
          <span>Contoh Pengajuan:</span>
          {['WGL-2026-0001', 'WGL-2026-0002', 'WGL-2026-0003', 'WGL-2026-0004'].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setInputNomor(code);
                fetchStatus(code);
              }}
              className="font-mono bg-sand hover:bg-ochre hover:text-white text-ocean-dark px-2.5 py-1 rounded-lg border border-ochre/30 transition-colors"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Error Card */}
      {error && (
        <div className="p-6 rounded-2xl bg-coral-soft border border-coral/30 text-coral text-sm font-medium flex items-start gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Pencarian Tidak Ditemukan</p>
            <p className="text-xs opacity-90">{error}</p>
            <p className="text-[11px] opacity-75 pt-1">
              *Pastikan penulisan nomor pengajuan sudah tepat dan diawali format <strong>WGL-YYYY-XXXX</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Data Result Card */}
      {data && (
        <div className="space-y-8 animate-fadeIn">
          {/* Header Summary */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-mid/10">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-ocean-mid uppercase tracking-wider">
                  Nomor Pengajuan Surat
                </span>
                <h2 className="font-mono text-2xl sm:text-3xl font-extrabold text-ocean-dark">
                  {data.nomorPengajuan}
                </h2>
              </div>
              <div>
                <Badge status={data.status} size="md" />
              </div>
            </div>

            {/* Applicant Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="space-y-1 bg-sand-light p-3.5 rounded-xl border border-ocean-mid/10">
                <span className="text-ocean-mid/70 flex items-center gap-1.5 font-medium">
                  <User className="w-4 h-4 text-ochre" /> Nama Pemohon
                </span>
                <p className="font-bold text-ocean-dark">{data.nama}</p>
              </div>

              <div className="space-y-1 bg-sand-light p-3.5 rounded-xl border border-ocean-mid/10">
                <span className="text-ocean-mid/70 flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-ochre" /> NIK Pemohon
                </span>
                <p className="font-mono font-bold text-ocean-dark">{data.nikSensored}</p>
              </div>

              <div className="space-y-1 bg-sand-light p-3.5 rounded-xl border border-ocean-mid/10">
                <span className="text-ocean-mid/70 flex items-center gap-1.5 font-medium">
                  <FileText className="w-4 h-4 text-ochre" /> Jenis Surat
                </span>
                <p className="font-bold text-ocean-dark">
                  {getJenisSuratLabel(data.jenisSurat)}
                </p>
              </div>

              <div className="space-y-1 bg-sand-light p-3.5 rounded-xl border border-ocean-mid/10">
                <span className="text-ocean-mid/70 flex items-center gap-1.5 font-medium">
                  <Calendar className="w-4 h-4 text-ochre" /> Waktu Dibuat
                </span>
                <p className="font-bold text-ocean-dark">
                  {new Date(data.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>

            {/* Keperluan */}
            <div className="bg-ocean-soft p-4 rounded-xl space-y-1 border border-ocean-mid/10 text-xs sm:text-sm">
              <span className="font-bold text-ocean-dark block">Tujuan Permohonan:</span>
              <p className="text-ocean-mid italic">&quot;{data.keperluan}&quot;</p>
            </div>
          </div>

          {/* Signature Stepper Dermaga Component */}
          <StepperDermaga currentStatus={data.status} riwayat={data.riwayat} />
        </div>
      )}
    </div>
  );
}

export default function CekStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-ocean-mid font-medium text-sm">
          Memuat pelacak status...
        </div>
      }
    >
      <CekStatusContent />
    </Suspense>
  );
}
