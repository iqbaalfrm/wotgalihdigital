'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Copy, Check, Search, ArrowLeft, Anchor } from 'lucide-react';
import { Button } from '@/components/ui/Button';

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
    <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-8">
      {/* Icon Success Card */}
      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-sea-green/30 shadow-xl space-y-6">
        <div className="w-16 h-16 rounded-full bg-sea-light border border-sea-green/40 flex items-center justify-center text-sea-green mx-auto shadow-inner animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ocean-dark">
            Pengajuan Berhasil Dikirim!
          </h1>
          <p className="text-xs sm:text-sm text-ocean-mid/80 max-w-md mx-auto">
            Terima kasih, Bapak/Ibu <strong className="text-ocean-dark">{decodeURIComponent(nama)}</strong>. Permohonan Anda telah tersimpan di sistem Balai Desa Wotgalih.
          </p>
        </div>

        {/* Request Number Box */}
        <div className="bg-sand p-6 rounded-2xl border border-ochre/30 space-y-3">
          <span className="text-xs font-semibold text-ocean-mid uppercase tracking-wider block">
            Nomor Pengajuan Unik Anda
          </span>
          <div className="flex items-center justify-center gap-3">
            <span className="font-mono text-2xl sm:text-3xl font-extrabold text-ocean-dark tracking-wider">
              {nomor}
            </span>
            <button
              onClick={handleCopy}
              className="p-2 rounded-xl bg-white/80 border border-ochre/40 text-ochre hover:bg-ochre hover:text-white transition-all shadow-sm"
              title="Salin Nomor Pengajuan"
            >
              {copied ? <Check className="w-5 h-5 text-sea-green" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
          {copied && (
            <p className="text-xs text-sea-green font-semibold animate-pulse">
              ✓ Nomor pengajuan berhasil disalin!
            </p>
          )}
        </div>

        {/* Info Instruction */}
        <div className="text-xs text-ocean-mid/75 bg-ocean-soft p-4 rounded-xl text-left space-y-1.5 border border-ocean-mid/10">
          <p className="font-bold text-ocean-dark flex items-center gap-1.5">
            <Anchor className="w-4 h-4 text-ochre shrink-0" /> Simpan baik-baik nomor ini
          </p>
          <p>
            Nomor di atas digunakan untuk memantau progres permohonan melalui menu <strong>Cek Status</strong> tanpa perlu datang ke kantor desa terlebih dahulu.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href={`/cek-status?nomor=${nomor}`} className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              leftIcon={<Search className="w-4 h-4" />}
              className="w-full shadow-lg shadow-ochre/20"
            >
              Cek Status Surat Ini
            </Button>
          </Link>
          <Link href="/" className="w-full sm:w-auto">
            <Button variant="outline" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />} className="w-full">
              Kembali ke Beranda
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BerhasilPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-ocean-mid font-medium text-sm">
          Menyiapkan konfirmasi pengajuan...
        </div>
      }
    >
      <BerhasilContent />
    </Suspense>
  );
}
