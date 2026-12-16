'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { STATUS_LIST } from '@/lib/validations';
import { getJenisSuratLabel } from '@/lib/surat-label';

type RiwayatItem = {
  id: string;
  status: string;
  catatan: string | null;
  createdAt: string;
};

type Hasil = {
  nomorPengajuan: string;
  nama: string;
  nikSensored: string;
  jenisSurat: string;
  keperluan: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  riwayat: RiwayatItem[];
};

function statusLabel(status: string) {
  return STATUS_LIST.find((s) => s.id === status)?.label || status;
}

function formatTanggal(value: string) {
  return new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function CekStatusContent() {
  const searchParams = useSearchParams();
  const [nomor, setNomor] = useState(searchParams.get('nomor') || '');
  const [verifikasi, setVerifikasi] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasil, setHasil] = useState<Hasil | null>(null);

  useEffect(() => {
    const n = searchParams.get('nomor');
    if (n) setNomor(n);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setHasil(null);

    const nomorClean = nomor.trim().toUpperCase();
    const verifClean = verifikasi.replace(/\D/g, '');
    if (!nomorClean) {
      setError('Nomor pengajuan wajib diisi.');
      return;
    }
    if (verifClean.length !== 4 && verifClean.length !== 6) {
      setError('Masukkan 6 digit terakhir NIK atau 4 digit terakhir nomor HP.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/pengajuan/${encodeURIComponent(nomorClean)}?verifikasi=${verifClean}`
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Data pengajuan tidak ditemukan.');
        return;
      }
      setHasil(json.data);
    } catch {
      setError('Terjadi gangguan koneksi. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ps-page">
      <div className="main-container" style={{ maxWidth: 860 }}>
        <nav className="ps-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <Link href="/layanan-surat">Layanan Surat</Link>
          <span aria-hidden="true">/</span>
          <span>Cek Status Pengajuan</span>
        </nav>

        <header className="ps-head">
          <div>
            <p className="ps-eyebrow">Pelayanan Surat Online</p>
            <h1>Cek Status Pengajuan</h1>
            <p className="ps-desc">
              Masukkan nomor pengajuan yang Anda terima setelah mengirim formulir, lalu
              verifikasi dengan 6 digit terakhir NIK atau 4 digit terakhir nomor HP.
            </p>
          </div>
        </header>

        <form className="ps-form" onSubmit={handleSubmit} noValidate>
          {error ? (
            <div className="ps-alert" role="alert">
              {error}
            </div>
          ) : null}
          <div className="ps-grid">
            <div className="ps-field">
              <label htmlFor="cs-nomor">Nomor Pengajuan</label>
              <input
                id="cs-nomor"
                value={nomor}
                onChange={(e) => setNomor(e.target.value)}
                placeholder="Contoh: WGL-2026-0001"
                autoComplete="off"
                required
              />
            </div>
            <div className="ps-field">
              <label htmlFor="cs-verifikasi">Verifikasi (6 digit akhir NIK / 4 digit akhir HP)</label>
              <input
                id="cs-verifikasi"
                value={verifikasi}
                onChange={(e) => setVerifikasi(e.target.value)}
                placeholder="Contoh: 0001 atau 7890"
                inputMode="numeric"
                maxLength={6}
                autoComplete="off"
                required
              />
            </div>
          </div>
          <div className="ps-actions">
            <button type="submit" className="ps-btn ps-btn-primary" disabled={loading}>
              {loading ? 'Mengecek...' : 'Cek Status Pengajuan'}
            </button>
            <Link href="/layanan-surat" className="ps-btn ps-btn-outline">
              Ajukan Surat Baru
            </Link>
          </div>
        </form>

        {hasil ? (
          <section className="cs-result" aria-live="polite">
            <div className="cs-result-head">
              <div>
                <p className="ps-eyebrow">Status Pengajuan</p>
                <h2>{hasil.nomorPengajuan}</h2>
                <p className="ps-desc">
                  {hasil.nama} · NIK {hasil.nikSensored}
                </p>
              </div>
              <span className={`cs-badge cs-badge-${hasil.status}`}>
                {statusLabel(hasil.status)}
              </span>
            </div>

            <dl className="cs-meta">
              <div>
                <dt>Jenis Surat</dt>
                <dd>{getJenisSuratLabel(hasil.jenisSurat)}</dd>
              </div>
              <div>
                <dt>Diajukan</dt>
                <dd>{formatTanggal(hasil.createdAt)}</dd>
              </div>
              <div className="cs-meta-full">
                <dt>Keperluan / Rincian</dt>
                <dd className="cs-pre">{hasil.keperluan}</dd>
              </div>
            </dl>

            <div className="cs-timeline">
              <h3>Riwayat Proses</h3>
              <ol>
                {hasil.riwayat.map((r, idx) => (
                  <li key={r.id}>
                    <span className="cs-dot" aria-hidden="true" />
                    <div>
                      <strong>
                        {idx + 1}. {statusLabel(r.status)}
                      </strong>
                      <small>{formatTanggal(r.createdAt)}</small>
                      {r.catatan ? <p>{r.catatan}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

export default function CekStatusPage() {
  return (
    <Suspense fallback={<div className="ps-page"><div className="main-container"><p>Memuat...</p></div></div>}>
      <CekStatusContent />
    </Suspense>
  );
}
