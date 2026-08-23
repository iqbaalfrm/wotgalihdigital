'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  FileText,
  User,
  CreditCard,
  Phone,
  MapPin,
  HelpCircle,
  Send,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { pengajuanSchema, PengajuanInput, JENIS_SURAT_OPTIONS } from '@/lib/validations';

function FormLayananSuratContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const initialJenis = searchParams.get('jenis') || '';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PengajuanInput>({
    resolver: zodResolver(pengajuanSchema),
    defaultValues: {
      nama: '',
      nik: '',
      noHp: '',
      alamat: '',
      jenisSurat: initialJenis,
      keperluan: '',
    },
  });

  useEffect(() => {
    if (initialJenis) {
      setValue('jenisSurat', initialJenis);
    }
  }, [initialJenis, setValue]);

  const onSubmit = async (data: PengajuanInput) => {
    setServerError(null);

    try {
      const res = await fetch('/api/pengajuan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setServerError(result.error || 'Gagal mengirim pengajuan. Periksa data Anda.');
        return;
      }

      // Redirect ke halaman sukses dengan membawa nomor pengajuan
      router.push(
        `/layanan-surat/berhasil?nomor=${result.nomorPengajuan}&nama=${encodeURIComponent(
          data.nama
        )}`
      );
    } catch (err) {
      setServerError('Terjadi gangguan koneksi internet. Silakan coba lagi.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Header Form */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-ocean-soft text-ocean-mid text-xs font-semibold">
          <FileText className="w-4 h-4 text-ochre" />
          <span>Formulir Persuratan Digital</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ocean-dark">
          Pengajuan Surat Online
        </h1>
        <p className="text-sm text-ocean-mid/80 max-w-xl mx-auto">
          Isi data diri sesuai Kartu Tanda Penduduk (KTP) dan Kartu Keluarga (KK) Desa Wotgalih dengan cermat.
        </p>
      </div>

      {/* Form Container */}
      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-ocean-mid/15 shadow-coastal">
        {serverError && (
          <div className="mb-6 p-4 rounded-2xl bg-coral-soft border border-coral/30 text-coral text-xs sm:text-sm font-medium flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Section Data Pemohon */}
          <div className="space-y-4 pb-6 border-b border-ocean-mid/10">
            <h3 className="font-serif text-lg font-bold text-ocean-dark flex items-center gap-2">
              <User className="w-5 h-5 text-ochre" /> 1. Data Identitas Pemohon
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nama Lengkap (Sesuai KTP)"
                placeholder="Contoh: Budi Santoso"
                required
                leftIcon={<User className="w-4 h-4" />}
                error={errors.nama?.message}
                {...register('nama')}
              />

              <Input
                label="NIK (Nomor Induk Kependudukan)"
                placeholder="16 digit angka KTP (contoh: 332801...)"
                required
                maxLength={16}
                leftIcon={<CreditCard className="w-4 h-4" />}
                error={errors.nik?.message}
                {...register('nik')}
              />
            </div>

            <Input
              label="Nomor HP / WhatsApp Aktif"
              placeholder="Contoh: 081234567890 atau +6281234567890"
              required
              leftIcon={<Phone className="w-4 h-4" />}
              helperText="Digunakan untuk menginformasikan progres permohonan surat"
              error={errors.noHp?.message}
              {...register('noHp')}
            />

            <Input
              label="Alamat Lengkap Dusun / RT / RW"
              placeholder="Contoh: RT 02 / RW 01, Dusun Karanganyar, Desa Wotgalih"
              leftIcon={<MapPin className="w-4 h-4" />}
              error={errors.alamat?.message}
              {...register('alamat')}
            />
          </div>

          {/* Section Rincian Surat */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-bold text-ocean-dark flex items-center gap-2">
              <FileText className="w-5 h-5 text-ochre" /> 2. Rincian Kebutuhan Surat
            </h3>

            {/* Select Jenis Surat */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-ocean-dark">
                Jenis Surat Administrasi <span className="text-coral">*</span>
              </label>
              <select
                className={`w-full rounded-xl border bg-white/90 px-4 py-2.5 text-sm text-ocean-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-mid focus:border-transparent transition-all ${
                  errors.jenisSurat
                    ? 'border-coral focus:ring-coral'
                    : 'border-ocean-mid/20 hover:border-ocean-mid/40'
                }`}
                {...register('jenisSurat')}
              >
                <option value="">-- Pilih Jenis Surat --</option>
                {JENIS_SURAT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.jenisSurat && (
                <p className="text-xs text-coral font-medium flex items-center gap-1">
                  <span>⚠️</span> {errors.jenisSurat.message}
                </p>
              )}
            </div>

            {/* Keperluan */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-ocean-dark">
                Tujuan / Keperluan Permohonan <span className="text-coral">*</span>
              </label>
              <textarea
                rows={4}
                placeholder="Tuliskan secara jelas keperluan permohonan surat ini (minimal 10 karakter). Contoh: Persyaratan pendaftaran pekerjaan atau permohonan kredit KUR Bank..."
                className={`w-full rounded-xl border bg-white/90 p-4 text-sm text-ocean-dark placeholder:text-ocean-mid/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-mid focus:border-transparent transition-all ${
                  errors.keperluan
                    ? 'border-coral focus:ring-coral'
                    : 'border-ocean-mid/20 hover:border-ocean-mid/40'
                }`}
                {...register('keperluan')}
              />
              {errors.keperluan ? (
                <p className="text-xs text-coral font-medium flex items-center gap-1">
                  <span>⚠️</span> {errors.keperluan.message}
                </p>
              ) : (
                <p className="text-xs text-ocean-mid/70">
                  Pastikan penjelasan tujuan ditulis dengan sopan dan lengkap.
                </p>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-ocean-mid/10">
            <Button
              type="submit"
              size="lg"
              variant="primary"
              isLoading={isSubmitting}
              rightIcon={<Send className="w-5 h-5" />}
              className="w-full shadow-lg shadow-ochre/20"
            >
              Kirim Pengajuan Surat
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function FormLayananSuratPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-ocean-mid font-medium text-sm">
          Memuat formulir pengajuan...
        </div>
      }
    >
      <FormLayananSuratContent />
    </Suspense>
  );
}
