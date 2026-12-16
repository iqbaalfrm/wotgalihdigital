import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';
import { PageHero } from '@/components/public/PageHero';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Katalog Layanan Surat',
  description:
    'Daftar layanan surat Desa Wotgalih beserta persyaratan, prosedur, dan estimasi penyelesaian.',
  alternates: { canonical: '/layanan-surat/katalog' },
};

export default async function KatalogLayananPage({
  searchParams,
}: {
  searchParams: { kategori?: string };
}) {
  const kategori = searchParams.kategori?.trim() || '';
  const items = await safeQuery(
    prisma.layananSurat.findMany({
      where: {
        aktif: true,
        ...(kategori ? { kategori } : {}),
      },
      orderBy: [{ kategori: 'asc' }, { nama: 'asc' }],
    }),
    [],
    'layanan-katalog'
  );

  const categoryRows = await safeQuery(
    prisma.layananSurat.findMany({
      where: { aktif: true },
      select: { kategori: true },
    }),
    [],
    'layanan-categories'
  );
  const categories = Array.from(
    new Set(categoryRows.map((item) => item.kategori))
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="Pelayanan Administrasi"
        title="Katalog Layanan Surat"
        description="Pilih jenis surat, periksa persyaratan, lalu ajukan secara online. Semua layanan administrasi desa tidak dipungut biaya."
      >
        <Link
          href="/layanan-surat"
          className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Ajukan surat
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </PageHero>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link
            href="/layanan-surat/katalog"
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              kategori
                ? 'border-ocean-mid/20 text-ocean-mid hover:bg-sand'
                : 'border-ochre/40 bg-ochre/10 text-ochre'
            }`}
          >
            Semua
          </Link>
          {categories.map((category) => (
            <Link
              key={category}
              href={`/layanan-surat/katalog?kategori=${encodeURIComponent(category)}`}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                kategori === category
                  ? 'border-ochre/40 bg-ochre/10 text-ochre'
                  : 'border-ocean-mid/20 text-ocean-mid hover:bg-sand'
              }`}
            >
              {category}
            </Link>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-ocean-mid/15 bg-white p-10 text-center">
          <p className="font-serif text-lg font-semibold text-ocean-dark">
            Belum ada layanan
          </p>
          <p className="mt-2 text-sm text-ocean-mid">
            Katalog layanan akan tampil setelah diisi melalui panel admin.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-xl border border-ocean-mid/15 bg-white p-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-ochre">
                  {item.kategori}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-ocean-mid/20 bg-sand px-2 py-0.5 text-[10px] font-semibold text-ocean-dark">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {item.slaHari} hari
                </span>
                <span className="rounded-full border border-sea-green/30 bg-sea-light px-2 py-0.5 text-[10px] font-semibold text-sea-green">
                  {item.biaya}
                </span>
              </div>

              <h2 className="mt-3 font-serif text-xl font-semibold text-ocean-dark">
                {item.nama}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ocean-mid">
                {item.deskripsi}
              </p>

              {item.persyaratan.length > 0 && (
                <div className="mt-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-ocean-mid">
                    Persyaratan
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {item.persyaratan.map((requirement, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-xs leading-relaxed text-ocean-mid"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sea-green"
                          aria-hidden="true"
                        />
                        <span>{requirement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-auto pt-5">
                <Link
                  href={`/layanan-surat?jenis=${encodeURIComponent(item.kode)}`}
                  className="inline-flex w-full items-center justify-between rounded-md border border-ocean-mid/20 px-4 py-2.5 text-sm font-semibold text-ocean-dark transition-colors hover:border-ochre/40 hover:bg-sand"
                >
                  Ajukan layanan ini
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
