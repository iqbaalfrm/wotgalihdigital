import React from 'react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';
import { NegHeader } from '@/components/neg/NegHeader';
import { NegFooter } from '@/components/neg/NegFooter';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Struktur Organisasi - Pemerintah Desa Wotgalih',
  description: 'Bagan Struktur Organisasi dan Tata Kerja Pemerintah Desa Wotgalih.',
};

type Perangkat = {
  id: string;
  nama: string;
  jabatan: string;
  fotoUrl: string | null;
  urutan: number;
};

function OrgCard({
  item,
  highlight = false,
}: {
  item: Perangkat;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center rounded-2xl border p-4 text-center shadow-sm transition hover:shadow-md ${
        highlight
          ? 'border-emerald-600/30 bg-emerald-50/70'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="mb-3 h-16 w-16 overflow-hidden rounded-full border-2 border-emerald-600/20 bg-slate-100">
        {item.fotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.fotoUrl}
            alt={item.nama}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-lg font-bold text-emerald-700">
            {item.nama
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase()}
          </div>
        )}
      </div>
      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
        {item.jabatan}
      </span>
      <h3 className="mt-2 text-sm font-bold text-slate-900">{item.nama}</h3>
    </div>
  );
}

export default async function StrukturOrganisasiPage() {
  const perangkat = await safeQuery(
    prisma.perangkatDesa.findMany({
      where: { aktif: true },
      orderBy: [{ urutan: 'asc' }, { createdAt: 'asc' }],
      select: { id: true, nama: true, jabatan: true, fotoUrl: true, urutan: true },
    }),
    [],
    'struktur-organisasi'
  );

  const kades = perangkat.filter((p) => /kepala desa|kades/i.test(p.jabatan));
  const sekdes = perangkat.filter((p) => /sekretaris desa|sekdes/i.test(p.jabatan));
  const kadus = perangkat.filter((p) => /kepala dusun|kadus|dukuh/i.test(p.jabatan));
  const usedIds = new Set([...kades, ...sekdes, ...kadus].map((p) => p.id));
  const staf = perangkat.filter((p) => !usedIds.has(p.id));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <NegHeader />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Pemerintah Desa Wotgalih
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Bagan Struktur Organisasi
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Susunan organisasi dan tata kerja Pemerintah Desa Wotgalih dalam melayani masyarakat.
          </p>
        </div>

        {perangkat.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Data perangkat desa belum tersedia. Silakan tambahkan melalui menu{' '}
            <strong>Perangkat Desa</strong> di panel admin.
          </div>
        ) : (
          <div className="space-y-8">
            {/* Level 1: Kepala Desa */}
            {kades.length > 0 && (
              <div className="flex flex-col items-center">
                <div className="w-full max-w-xs">
                  {kades.map((p) => (
                    <OrgCard key={p.id} item={p} highlight />
                  ))}
                </div>
                {(sekdes.length > 0 || staf.length > 0 || kadus.length > 0) && (
                  <div className="h-8 w-0.5 bg-emerald-600/30" />
                )}
              </div>
            )}

            {/* Level 2: Sekretaris Desa */}
            {sekdes.length > 0 && (
              <div className="flex flex-col items-center">
                <div className="w-full max-w-xs">
                  {sekdes.map((p) => (
                    <OrgCard key={p.id} item={p} highlight />
                  ))}
                </div>
                {(staf.length > 0 || kadus.length > 0) && (
                  <div className="h-8 w-0.5 bg-emerald-600/30" />
                )}
              </div>
            )}

            {/* Level 3: Kasi & Kaur */}
            {staf.length > 0 && (
              <div>
                <h2 className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                  Kepala Seksi &amp; Kepala Urusan
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {staf.map((p) => (
                    <OrgCard key={p.id} item={p} />
                  ))}
                </div>
              </div>
            )}

            {/* Level 4: Kepala Dusun / Dukuh */}
            {kadus.length > 0 && (
              <div className="pt-4">
                <h2 className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                  Kepala Dusun / Dukuh
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
                  {kadus.map((p) => (
                    <OrgCard key={p.id} item={p} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <NegFooter />
    </div>
  );
}
