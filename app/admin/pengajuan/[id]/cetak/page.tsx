import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { ArrowLeft } from 'lucide-react';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getJenisSuratLabel } from '@/lib/surat-label';
import { PrintButton } from '@/components/admin/PrintButton';

export const dynamic = 'force-dynamic';

export default async function CetakSuratPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/admin/login');
  }

  const pengajuan = await prisma.pengajuan.findUnique({
    where: { id: params.id },
  });

  if (!pengajuan) {
    notFound();
  }

  const jenisLabel = getJenisSuratLabel(pengajuan.jenisSurat);
  const isFinal = ['disetujui', 'selesai'].includes(pengajuan.status);
  const tanggalCetak = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const kades = await prisma.perangkatDesa.findFirst({
    where: {
      aktif: true,
      jabatan: { contains: 'Kepala Desa', mode: 'insensitive' },
    },
    orderBy: { urutan: 'asc' },
    select: { nama: true },
  });
  const namaKades = kades?.nama || 'Kepala Desa Wotgalih';

  return (
    <div className="min-h-screen bg-neg-tint-2 py-6 font-admin print:bg-white print:py-0">
      <div className="mx-auto max-w-[210mm] px-4 sm:px-6 print:px-0">
        <div className="no-print mb-4 flex items-center justify-between gap-3">
          <Link
            href={`/admin/pengajuan/${pengajuan.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neg-ink/10 bg-white px-3.5 py-2 text-xs font-semibold text-neg-ink-secondary transition hover:bg-neg-surface-alt hover:text-neg-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke detail
          </Link>
          <PrintButton />
        </div>

        {!isFinal ? (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Status pengajuan masih <strong>{pengajuan.status}</strong>. Dokumen ini
            adalah draft dan belum disetujui.
          </div>
        ) : null}

        <style
          dangerouslySetInnerHTML={{
            __html: `
              @page {
                size: A4;
                margin: 4cm 3cm 3cm 3cm;
              }
              article,
              article * {
                font-family: "Times New Roman", Times, serif !important;
                font-size: 12pt !important;
                line-height: 1.5 !important;
              }
              @media print {
                body {
                  background: #ffffff !important;
                }
              }
            `,
          }}
        />
        <article
          style={{ fontFamily: '"Times New Roman", Times, serif', fontSize: '12pt' }}
          className="relative mx-auto w-full max-w-[210mm] overflow-hidden rounded-xl border border-neg-ink/10 bg-white pt-[4cm] pr-[3cm] pb-[3cm] pl-[3cm] text-black shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
        >

          <div className="relative z-10">
            <header className="flex items-center gap-4 border-b-4 border-double border-slate-900 pb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/neg/theme/logo-kab-tegal.svg"
                alt="Lambang Kabupaten Tegal"
                className="h-20 w-20 shrink-0 object-contain"
              />
              <div className="flex-1 text-center">
                <p className="font-admin text-lg font-bold uppercase leading-tight text-neg-ink">
                  Pemerintah Kabupaten Tegal
                </p>
                <p className="font-admin text-base font-semibold uppercase text-neg-ink">
                  Kecamatan Jatinegara
                </p>
                <p className="font-admin text-xl font-bold uppercase text-neg-ink">
                  Desa Wotgalih
                </p>
                <p className="mt-1 text-[11px] text-neg-ink-secondary">
                  Jl. Raya Desa Wotgalih, Kec. Jatinegara, Kab. Tegal, Jawa Tengah 52473
                </p>
              </div>
              <div className="hidden w-20 shrink-0 sm:block" aria-hidden="true" />
            </header>

            <div className="mt-8 text-center">
              <h1 className="font-admin text-lg font-bold uppercase underline text-neg-ink">
                {jenisLabel}
              </h1>
              <p className="mt-1 font-mono text-xs text-neg-ink-secondary">
                Nomor: {pengajuan.nomorPengajuan}
              </p>
            </div>

            <p className="mt-8 text-sm leading-7 text-neg-ink">
              Yang bertanda tangan di bawah ini, Kepala Desa Wotgalih, Kecamatan
              Jatinegara, Kabupaten Tegal, menerangkan dengan sebenarnya bahwa:
            </p>

            <table className="mt-4 w-full text-sm text-neg-ink">
              <tbody>
                <tr>
                  <td className="w-32 py-1 align-top">Nama</td>
                  <td className="w-3 py-1 align-top">:</td>
                  <td className="py-1 font-semibold">{pengajuan.nama}</td>
                </tr>
                <tr>
                  <td className="py-1 align-top">NIK</td>
                  <td>:</td>
                  <td className="py-1 font-mono">{pengajuan.nik}</td>
                </tr>
                <tr>
                  <td className="py-1 align-top">No. HP</td>
                  <td>:</td>
                  <td className="py-1 font-mono">{pengajuan.noHp}</td>
                </tr>
                <tr>
                  <td className="py-1 align-top">Alamat</td>
                  <td>:</td>
                  <td className="py-1">{pengajuan.alamat || 'Desa Wotgalih'}</td>
                </tr>
              </tbody>
            </table>

            <p className="mt-6 text-sm leading-7 text-neg-ink">
              Adalah benar warga Desa Wotgalih yang saat ini berdomisili di alamat
              tersebut. Yang bersangkutan mengajukan permohonan{' '}
              <strong>{jenisLabel.toLowerCase()}</strong> dengan keperluan:
            </p>

            <p className="mt-3 whitespace-pre-line text-justify leading-relaxed text-black">
              {pengajuan.keperluan}
            </p>

            <p className="mt-6 text-sm leading-7 text-neg-ink">
              Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat
              dipergunakan sebagaimana mestinya.
            </p>

            <div className="mt-14 flex justify-end">
              <div className="text-center text-sm text-neg-ink">
                <p>Wotgalih, {tanggalCetak}</p>
                <p>Kepala Desa Wotgalih</p>
                <div className="h-20" />
                <p className="font-bold underline">{namaKades}</p>
              </div>
            </div>
          </div>
        </article>

        <p className="no-print mt-4 text-center text-[11px] text-neg-ink-muted">
          Gunakan tombol Cetak lalu pilih &ldquo;Save as PDF&rdquo; untuk mengunduh
          dokumen.
        </p>
      </div>
    </div>
  );
}
