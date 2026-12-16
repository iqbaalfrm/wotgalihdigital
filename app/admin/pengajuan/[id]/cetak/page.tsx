import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { ArrowLeft } from 'lucide-react';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { JENIS_SURAT_OPTIONS } from '@/lib/validations';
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

  const jenisLabel =
    JENIS_SURAT_OPTIONS.find((option) => option.id === pengajuan.jenisSurat)
      ?.label ?? pengajuan.jenisSurat;

  const isFinal = ['disetujui', 'selesai'].includes(pengajuan.status);
  const tanggalCetak = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-sand-light py-6 print:bg-white print:py-0">
      <div className="mx-auto max-w-[210mm] px-4 sm:px-6 print:px-0">
        <div className="no-print mb-4 flex items-center justify-between gap-3">
          <Link
            href={`/admin/pengajuan/${pengajuan.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ocean-mid transition-colors hover:text-ocean-dark"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke detail
          </Link>
          <PrintButton />
        </div>

        {!isFinal && (
          <div className="mb-4 rounded-xl border border-ochre/40 bg-ochre-light p-3 text-xs text-ocean-dark">
            Status pengajuan masih <strong>{pengajuan.status}</strong>. Dokumen ini
            adalah draft dan belum disetujui.
          </div>
        )}

        <article className="relative overflow-hidden rounded-xl border border-ocean-mid/20 bg-white p-8 shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none sm:p-12">
          {!isFinal && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="select-none font-serif text-[120px] font-bold uppercase tracking-widest text-coral/10 -rotate-[28deg]">
                Draft
              </span>
            </div>
          )}

          <div className="relative z-10">
            <header className="border-b-4 border-double border-ocean-dark pb-4 text-center">
              <p className="font-serif text-lg font-bold uppercase leading-tight text-ocean-dark">
                Pemerintah Kabupaten Tegal
              </p>
              <p className="font-serif text-base font-semibold uppercase text-ocean-dark">
                Kecamatan Jatinegara
              </p>
              <p className="font-serif text-xl font-bold uppercase text-ocean-dark">
                Desa Wotgalih
              </p>
              <p className="mt-1 text-[11px] text-ocean-mid">
                Jl. Raya Desa Wotgalih, Kec. Jatinegara, Kab. Tegal, Jawa Tengah
                52472
              </p>
            </header>

            <div className="mt-8 text-center">
              <h1 className="font-serif text-lg font-bold uppercase underline text-ocean-dark">
                {jenisLabel}
              </h1>
              <p className="mt-1 font-mono text-xs text-ocean-mid">
                Nomor: {pengajuan.nomorPengajuan}
              </p>
            </div>

            <p className="mt-8 text-sm leading-7 text-ocean-dark">
              Yang bertanda tangan di bawah ini, Kepala Desa Wotgalih, Kecamatan
              Jatinegara, Kabupaten Tegal, menerangkan dengan sebenarnya bahwa:
            </p>

            <table className="mt-4 w-full text-sm text-ocean-dark">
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

            <p className="mt-6 text-sm leading-7 text-ocean-dark">
              Adalah benar warga Desa Wotgalih yang saat ini berdomisili di alamat
              tersebut. Yang bersangkutan mengajukan permohonan{' '}
              <strong>{jenisLabel.toLowerCase()}</strong> dengan keperluan:
            </p>

            <p className="mt-3 border-l-4 border-ochre bg-sand-light/60 px-4 py-3 text-sm italic leading-7 text-ocean-dark">
              <span className="whitespace-pre-line">&ldquo;{pengajuan.keperluan}&rdquo;</span>
            </p>

            <p className="mt-6 text-sm leading-7 text-ocean-dark">
              Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat
              dipergunakan sebagaimana mestinya.
            </p>

            <div className="mt-14 flex justify-end">
              <div className="text-center text-sm text-ocean-dark">
                <p>Wotgalih, {tanggalCetak}</p>
                <p>Kepala Desa Wotgalih</p>
                <div className="h-20" />
                <p className="font-bold underline">H. Moh. Slamet, S.Pd</p>
              </div>
            </div>
          </div>
        </article>

        <p className="no-print mt-4 text-center text-[11px] text-ocean-mid">
          Gunakan tombol Cetak lalu pilih &ldquo;Save as PDF&rdquo; untuk mengunduh
          dokumen.
        </p>
      </div>
    </div>
  );
}
