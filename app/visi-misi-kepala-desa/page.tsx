import React from 'react';
import { NegHeader } from '@/components/neg/NegHeader';
import { NegFooter } from '@/components/neg/NegFooter';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Visi & Misi Kepala Desa - Desa Wotgalih',
  description: 'Visi dan Misi Pemerintah Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal.',
};

const MISI_LIST = [
  'Mewujudkan tata kelola pemerintahan desa yang bersih, transparan, akuntabel, serta mudah diakses melalui layanan digital.',
  'Mempercepat pembangunan dan pemerataan infrastruktur desa di seluruh wilayah dukuh (Wanarata, Krajan, Karangsari, dan Luadi).',
  'Mendorong kemandirian ekonomi warga melalui penguatan sektor pertanian, perkebunan, dan pemberdayaan UMKM desa.',
  'Meningkatkan kualitas layanan kesehatan, pendidikan, dan perlindungan sosial bagi masyarakat secara tepat sasaran.',
  'Memperkuat nilai-nilai keagamaan, gotong royong, keamanan lingkungan, serta pelestarian budaya lokal Desa Wotgalih.',
];

export default function VisiMisiPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <NegHeader />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Pemerintah Desa Wotgalih
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Visi &amp; Misi Kepala Desa
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Arah kebijakan dan komitmen pembangunan Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal.
          </p>
        </div>

        {/* Visi */}
        <section className="mb-8 rounded-3xl border border-emerald-600/20 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
            Visi
          </div>
          <blockquote className="text-lg font-semibold leading-relaxed text-slate-900 sm:text-2xl">
            &ldquo;Mewujudkan Desa Wotgalih yang Maju, Mandiri, Sejahtera, Transparan, dan Berakhlak Mulia Berbasis Potensi Lokal dan Pelayanan Digital.&rdquo;
          </blockquote>
        </section>

        {/* Misi */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
            Misi
          </div>
          <ol className="space-y-4">
            {MISI_LIST.map((misi, idx) => (
              <li
                key={idx}
                className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                  {idx + 1}
                </span>
                <p className="pt-1 text-sm leading-relaxed text-slate-700 sm:text-base">
                  {misi}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <NegFooter />
    </div>
  );
}
