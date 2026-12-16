'use client';

import React, { useEffect } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-coral/30 bg-coral-soft text-coral">
        <AlertCircle className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-coral">
        Terjadi kesalahan
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ocean-dark sm:text-4xl">
        Halaman gagal dimuat.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ocean-mid">
        Silakan coba lagi. Jika masalah berlanjut, hubungi perangkat desa.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          onClick={reset}
          leftIcon={<RefreshCw className="h-4 w-4" />}
        >
          Coba lagi
        </Button>
        <ButtonLink href="/" variant="outline">
          Kembali ke beranda
        </ButtonLink>
      </div>
    </div>
  );
}
