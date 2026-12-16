'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Copy, Check, Search, ArrowLeft, Anchor } from 'lucide-react';
import { ButtonLink } from '@/components/ui/ButtonLink';

function BerhasilContent() {
  const searchParams = useSearchParams();
  const nomor = searchParams.get('nomor') || 'WGL-2026-XXXX';
  const nama = searchParams.get('nama') || 'Warga';

  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(nomor);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="mx-auto max-w-xl space-y-8 px-4 py-16 text-center">
      {/* Icon Success Card */}
      <div className="space-y-6 rounded-xl border border-ocean-mid/15 bg-white p-8 sm:p-10">
        <div className="mx-auto flex h-16 w-16 animate-fadeIn items-center justify-center rounded-full border border-sea-green/40 bg-sea-light text-sea-green">
          <CheckCircle2 className="h-10 w-10" strokeWidth={1.5} aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ocean-mid">
            Status awal · Diajukan
          </p>
          <h1 className="font-serif text-2xl font-semibold text-ocean-dark sm:text-3xl">
            Pengajuan berhasil dikirim
          </h1>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-ocean-mid sm:text-sm">
            Terima kasih, Bapak/Ibu{' '}
            <strong className="text-ocean-dark">{decodeURIComponent(nama)}</strong>.
            Permohonan Anda telah tersimpan di sistem Balai Desa Wotgalih.
          </p>
        </div>

        {/* Request Number Box */}
        <div className="space-y-3 rounded-lg border border-dashed border-ochre/40 bg-sand-light px-6 py-5">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-ocean-mid">
            Nomor Pengajuan Unik Anda
          </span>
          <div className="flex items-center justify-center gap-3">
            <span className="font-mono text-2xl font-extrabold tracking-wider text-ocean-dark sm:text-3xl">
              {nomor}
            </span>
            <button
              onClick={handleCopy}
              className="rounded-md border border-ochre/40 bg-white p-2 text-ochre shadow-sm transition-colors hover:bg-ochre hover:text-white"
              title="Salin Nomor Pengajuan"
              aria-label="Salin nomor pengajuan"
            >
              {copied ? (
                <Check className="h-5 w-5 text-sea-green" />
              ) : (
                <Copy className="h-5 w-5" />
              )}
            </button>
          </div>
          {copied && (
            <p className="flex items-center justify-center gap-1 text-xs font-semibold text-sea-green">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nomor pengajuan berhasil disalin!</span>
            </p>
          )}
        </div>

        {/* Info Instruction */}
        <div className="space-y-1.5 rounded-lg border border-ocean-mid/10 bg-ocean-soft p-4 text-left text-xs text-ocean-mid">
          <p className="flex items-center gap-1.5 font-bold text-ocean-dark">
            <Anchor className="h-4 w-4 shrink-0 text-ochre" strokeWidth={1.5} aria-hidden="true" />
            Simpan baik-baik nomor ini
          </p>
          <p className="leading-relaxed">
            Nomor di atas digunakan untuk memantau progres permohonan melalui menu{' '}
            <strong>Cek Status</strong> tanpa perlu datang ke kantor desa terlebih
            dahulu.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col items-center justify-center gap-3 border-t border-dashed border-ocean-mid/20 pt-6 sm:flex-row">
          <ButtonLink
            href={`/cek-status?nomor=${nomor}`}
            variant="primary"
            size="md"
            leftIcon={<Search className="h-4 w-4" />}
            className="w-full sm:w-auto"
          >
            Cek Status Surat Ini
          </ButtonLink>
          <ButtonLink
            href="/"
            variant="outline"
            size="md"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            className="w-full sm:w-auto"
          >
            Kembali ke Beranda
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

export default function BerhasilPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl space-y-6 px-4 py-16">
          <div className="h-[520px] animate-pulse rounded-xl border border-ocean-mid/10 bg-white" />
        </div>
      }
    >
      <BerhasilContent />
    </Suspense>
  );
}
