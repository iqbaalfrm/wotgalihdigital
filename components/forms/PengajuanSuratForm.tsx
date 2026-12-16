'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { SuratField, SuratItem } from '@/lib/surat-forms';

type Values = Record<string, string>;

type FormResult = {
  nomorPengajuan: string;
  nama: string;
};

const COMMON_FIELDS: SuratField[] = [
  {
    name: 'nama',
    label: 'Nama Lengkap (sesuai KTP)',
    type: 'text',
    required: true,
    placeholder: 'Contoh: Budi Santoso',
  },
  {
    name: 'nik',
    label: 'NIK',
    type: 'tel',
    required: true,
    placeholder: '16 digit angka KTP',
  },
  {
    name: 'noHp',
    label: 'Nomor HP / WhatsApp Aktif',
    type: 'tel',
    required: true,
    placeholder: 'Contoh: 081234567890',
  },
  {
    name: 'alamat',
    label: 'Alamat Lengkap (Dusun / RT / RW)',
    type: 'textarea',
    required: true,
    full: true,
    placeholder: 'Contoh: RT 02 / RW 01, Dusun Karanganyar, Desa Wotgalih',
  },
];

function emptyValues(surat: SuratItem): Values {
  const values: Values = {};
  for (const f of [...COMMON_FIELDS, ...surat.fields]) values[f.name] = '';
  values.keperluan = '';
  return values;
}

function validate(surat: SuratItem, values: Values): Record<string, string> {
  const errors: Record<string, string> = {};

  if ((values.nama || '').trim().length < 3) {
    errors.nama = 'Nama lengkap minimal 3 karakter.';
  }
  if (!/^\d{16}$/.test((values.nik || '').trim())) {
    errors.nik = 'NIK harus tepat 16 digit angka.';
  }
  if (!/^(\+62|62|0)8[1-9][0-9]{6,10}$/.test((values.noHp || '').trim())) {
    errors.noHp = 'Format nomor HP tidak valid (contoh: 081234567890).';
  }
  if ((values.alamat || '').trim().length < 5) {
    errors.alamat = 'Alamat lengkap wajib diisi.';
  }

  for (const f of surat.fields) {
    const raw = (values[f.name] || '').trim();
    if (f.required && !raw) {
      errors[f.name] = `${f.label} wajib diisi.`;
      continue;
    }
    if (f.type === 'number' && raw && !/^\d+$/.test(raw)) {
      errors[f.name] = `${f.label} harus berupa angka.`;
    }
  }

  if ((values.keperluan || '').trim().length < 10) {
    errors.keperluan = 'Tuliskan keperluan minimal 10 karakter.';
  }

  return errors;
}

function fieldInputType(field: SuratField): string {
  if (field.type === 'date') return 'date';
  if (field.type === 'number') return 'number';
  if (field.type === 'tel') return 'tel';
  return 'text';
}

export function PengajuanSuratForm({
  surat,
  embedded = false,
}: {
  surat: SuratItem;
  embedded?: boolean;
}) {
  const [values, setValues] = useState<Values>(() => emptyValues(surat));
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<FormResult | null>(null);
  const [copied, setCopied] = useState(false);
  const formTopRef = useRef<HTMLDivElement>(null);

  const allFields = useMemo(() => surat.fields, [surat]);

  const setValue = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length > 5) {
      setServerError('Maksimal 5 berkas lampiran.');
      setFiles(list.slice(0, 5));
      return;
    }
    setServerError(null);
    setFiles(list);
  };

  const uploadLampiran = async (): Promise<string[]> => {
    if (files.length === 0) return [];
    const fd = new FormData();
    for (const file of files) fd.append('files', file);
    const res = await fetch('/api/pengajuan/lampiran', { method: 'POST', body: fd });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Gagal mengunggah lampiran.');
    }
    return Array.isArray(json.paths) ? json.paths : [];
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (surat.fields.length === 0 && allFields.length === 0) {
      // tidak ada field khusus
    }

    const nextErrors = validate(surat, values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];
      const el = document.querySelector<HTMLElement>(`[name="${firstKey}"]`);
      el?.focus();
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSubmitting(true);
    try {
      const lampiranUrls = await uploadLampiran();

      const detailLines = surat.fields
        .filter((f) => (values[f.name] || '').trim())
        .map((f) => `${f.label}: ${values[f.name].trim()}`);

      const keperluan = detailLines.length
        ? `${values.keperluan.trim()}\n\nRincian ${surat.judul}:\n${detailLines.join('\n')}`
        : values.keperluan.trim();

      const res = await fetch('/api/pengajuan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: values.nama.trim(),
          nik: values.nik.trim(),
          noHp: values.noHp.trim(),
          alamat: values.alamat.trim(),
          jenisSurat: surat.judul,
          keperluan,
          lampiranUrls,
        }),
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json.success) {
        const details = json.details
          ? Object.values(json.details as Record<string, string[]>)
              .flat()
              .filter(Boolean)
              .join(' ')
          : '';
        setServerError(
          [json.error || 'Gagal mengirim pengajuan. Silakan coba lagi.', details]
            .filter(Boolean)
            .join(' ')
        );
        formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      setResult({
        nomorPengajuan: json.nomorPengajuan,
        nama: values.nama.trim(),
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Terjadi gangguan koneksi. Silakan coba lagi.'
      );
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.nomorPengajuan);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* ignore */
    }
  };

  if (result) {
    return (
      <div className="ps-success" ref={formTopRef}>
        <div className="ps-success-icon" aria-hidden="true">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <p className="ps-eyebrow">Pengajuan Terkirim</p>
        <h1>{surat.judul}</h1>
        <p className="ps-success-desc">
          Terima kasih, <strong>{result.nama}</strong>. Permohonan Anda telah tersimpan di
          sistem pelayanan Desa Wotgalih.
        </p>
        <div className="ps-nomor-box">
          <span>Nomor Pengajuan</span>
          <div>
            <strong>{result.nomorPengajuan}</strong>
            <button type="button" onClick={handleCopy} aria-label="Salin nomor pengajuan">
              {copied ? 'Tersalin' : 'Salin'}
            </button>
          </div>
        </div>
        <p className="ps-success-note">
          Simpan nomor pengajuan ini untuk menanyakan progres permohonan di Kantor Desa
          Wotgalih atau menghubungi perangkat desa.
        </p>
        <div className="ps-success-actions">
          <Link
            href={`/cek-status?nomor=${encodeURIComponent(result.nomorPengajuan)}`}
            className="ps-btn ps-btn-primary"
          >
            Cek Status Pengajuan
          </Link>
          <Link href="/layanan-surat" className="ps-btn ps-btn-outline">
            Ajukan Surat Lain
          </Link>
          <Link href="/" className="ps-btn ps-btn-outline">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={formTopRef}>
      {!embedded ? (
        <nav className="ps-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link href="/layanan-surat">Layanan Surat</Link>
        <span aria-hidden="true">/</span>
        <span>{surat.judul}</span>
        </nav>
      ) : null}

      {!embedded ? (
      <header className="ps-head">
        <div className="ps-head-icon" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={surat.icon} alt="" />
        </div>
        <div>
          <p className="ps-eyebrow">{surat.kategori}</p>
          <h1>{surat.judul}</h1>
          {surat.deskripsi ? <p className="ps-desc">{surat.deskripsi}</p> : null}
        </div>
      </header>
      ) : null}

      {!embedded && surat.persyaratan.length > 0 ? (
        <section className="ps-req" aria-label="Persyaratan">
          <h2>Persyaratan</h2>
          <ul>
            {surat.persyaratan.map((item, idx) => (
              <li key={idx}>
                <span className="ps-req-dot" aria-hidden="true" />
                <div>
                  <strong>{item.title}</strong>
                  {item.description ? <span>{item.description}</span> : null}
                </div>
                {item.required ? <em>Wajib</em> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <form className="ps-form" onSubmit={onSubmit} noValidate>
        {serverError ? (
          <div className="ps-alert" role="alert">
            {serverError}
          </div>
        ) : null}

        <div className="ps-form-note">
          Isi data diri Anda sesuai KTP/KK. Tanpa perlu membuat akun atau masuk terlebih
          dahulu.
        </div>

        <fieldset className="ps-fieldset">
          <legend>
            <span>1</span> Data Diri Pemohon
          </legend>
          <div className="ps-grid">
            {COMMON_FIELDS.map((field) => (
              <div
                key={field.name}
                className={`ps-field${field.full || field.type === 'textarea' ? ' ps-full' : ''}`}
              >
                <label htmlFor={`f-${field.name}`}>
                  {field.label}
                  {field.required ? <span aria-hidden="true"> *</span> : null}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    id={`f-${field.name}`}
                    name={field.name}
                    rows={3}
                    value={values[field.name] || ''}
                    placeholder={field.placeholder}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    aria-invalid={Boolean(errors[field.name])}
                  />
                ) : (
                  <input
                    id={`f-${field.name}`}
                    name={field.name}
                    type={fieldInputType(field)}
                    inputMode={field.name === 'nik' ? 'numeric' : undefined}
                    maxLength={field.name === 'nik' ? 16 : undefined}
                    value={values[field.name] || ''}
                    placeholder={field.placeholder}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    aria-invalid={Boolean(errors[field.name])}
                  />
                )}
                {errors[field.name] ? <p className="ps-error">{errors[field.name]}</p> : null}
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="ps-fieldset">
          <legend>
            <span>2</span> Data {surat.judul.replace(/^Surat\s+/i, '')}
          </legend>
          <div className="ps-grid">
            {surat.fields.map((field) => (
              <div
                key={field.name}
                className={`ps-field${field.full || field.type === 'textarea' ? ' ps-full' : ''}`}
              >
                <label htmlFor={`f-${field.name}`}>
                  {field.label}
                  {field.required ? <span aria-hidden="true"> *</span> : null}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    id={`f-${field.name}`}
                    name={field.name}
                    rows={3}
                    value={values[field.name] || ''}
                    placeholder={field.placeholder}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    aria-invalid={Boolean(errors[field.name])}
                  />
                ) : field.type === 'select' ? (
                  <select
                    id={`f-${field.name}`}
                    name={field.name}
                    value={values[field.name] || ''}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    aria-invalid={Boolean(errors[field.name])}
                  >
                    <option value="">-- Pilih --</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`f-${field.name}`}
                    name={field.name}
                    type={fieldInputType(field)}
                    value={values[field.name] || ''}
                    placeholder={field.placeholder}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    aria-invalid={Boolean(errors[field.name])}
                  />
                )}
                {errors[field.name] ? <p className="ps-error">{errors[field.name]}</p> : null}
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="ps-fieldset">
          <legend>
            <span>3</span> Keperluan &amp; Lampiran
          </legend>
          <div className="ps-grid">
            <div className="ps-field ps-full">
              <label htmlFor="f-keperluan">
                Tujuan / Keperluan Pengajuan<span aria-hidden="true"> *</span>
              </label>
              <textarea
                id="f-keperluan"
                name="keperluan"
                rows={3}
                value={values.keperluan || ''}
                placeholder="Tuliskan keperluan permohonan surat ini (minimal 10 karakter)"
                onChange={(e) => setValue('keperluan', e.target.value)}
                aria-invalid={Boolean(errors.keperluan)}
              />
              {errors.keperluan ? <p className="ps-error">{errors.keperluan}</p> : null}
            </div>
            <div className="ps-field ps-full">
              <label htmlFor="f-lampiran">Lampiran Persyaratan (opsional)</label>
              <input
                id="f-lampiran"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={handleFileChange}
              />
              <p className="ps-help">
                Maksimal 5 berkas (JPG, PNG, WEBP, PDF). Ukuran tiap berkas maksimal 5 MB.
              </p>
            </div>
          </div>
        </fieldset>

        <div className="ps-actions">
          <button type="submit" className="ps-btn ps-btn-primary" disabled={submitting}>
            {submitting ? 'Mengirim Pengajuan...' : 'Kirim Pengajuan Surat'}
          </button>
          <Link href="/layanan-surat" className="ps-btn ps-btn-outline">
            Pilih Surat Lain
          </Link>
        </div>
      </form>
    </div>
  );
}

export default PengajuanSuratForm;
