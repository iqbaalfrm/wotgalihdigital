import Link from 'next/link';
import { Anchor, ArrowLeft, Search } from 'lucide-react';
import { ButtonLink } from '@/components/ui/ButtonLink';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ochre/30 bg-sand text-ochre">
        <Anchor className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-ochre">
        404 · Halaman tidak ditemukan
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ocean-dark sm:text-4xl">
        Sepertinya Anda salah berlabuh.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ocean-mid">
        Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" leftIcon={<ArrowLeft className="h-4 w-4" />}>
          Kembali ke beranda
        </ButtonLink>
        <ButtonLink
          href="/cek-status"
          variant="outline"
          leftIcon={<Search className="h-4 w-4" />}
        >
          Cek status surat
        </ButtonLink>
      </div>
      <Link
        href="/profil"
        className="mt-6 text-xs text-ocean-mid underline decoration-ochre/60 underline-offset-4 hover:text-ochre"
      >
        Lihat profil desa
      </Link>
    </div>
  );
}
