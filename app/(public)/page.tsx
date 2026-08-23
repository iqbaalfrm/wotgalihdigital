import React from 'react';
import Link from 'next/link';
import {
  FileText,
  Search,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Users,
  Clock,
  ArrowRight,
  Sparkles,
  Award,
  Compass,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  const services = [
    {
      title: 'Surat Keterangan Domisili',
      desc: 'Surat bukti tempat tinggal resmi bagi warga Desa Wotgalih.',
      code: 'domisili',
    },
    {
      title: 'Surat Pengantar KTP / KK',
      desc: 'Pengantar pembuatan atau perbaikan identitas kependudukan.',
      code: 'pengantar_ktp',
    },
    {
      title: 'Surat Keterangan Usaha (SKU)',
      desc: 'Persyaratan legalitas usaha lokal dan pengajuan perbankan/KUR.',
      code: 'keterangan_usaha',
    },
    {
      title: 'Surat Ket. Tidak Mampu (SKTM)',
      desc: 'Bantuan keringanan biaya medis, pendidikan, dan bansos.',
      code: 'tidak_mampu',
    },
    {
      title: 'Surat Pengantar Nikah',
      desc: 'Kelengkapan administrasi calon pengantin ke KUA Kecamatan.',
      code: 'pengantar_nikah',
    },
    {
      title: 'Surat Keterangan Lainnya',
      desc: 'Pengurusan administrasi umum sesuai kebutuhan spesifik.',
      code: 'lainnya',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Isi Formulir Online',
      desc: 'Masukkan NIK 16 digit, data diri, dan pilih jenis surat yang dibutuhkan.',
    },
    {
      num: '02',
      title: 'Terima Kode Pengajuan',
      desc: 'Sistem memberikan nomor unik otomatis (contoh: WGL-2026-0001).',
    },
    {
      num: '03',
      title: 'Pantau Stepper Dermaga',
      desc: 'Cek status verifikasi perangkat desa secara live tanpa perlu login.',
    },
    {
      num: '04',
      title: 'Ambil Dokumen Selesai',
      desc: 'Surat disetujui & stempel resmi siap diambil di Balai Desa Wotgalih.',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-ocean-dark via-ocean-dark to-ocean-mid text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C98A3B_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-ochre/20 border border-ochre/40 text-ochre text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Inovasi Pelayanan Publik KKN Teknik Informatika</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-sand leading-tight">
              Pelayanan Persuratan Online <br />
              <span className="text-ochre">Desa Wotgalih</span>
            </h1>

            <p className="text-base sm:text-lg text-sand-dark/90 leading-relaxed max-w-2xl">
              Ajukan surat administrasi desa kapan saja dari rumah. Pantau progres pemrosesan secara transparan tanpa perlu bolak-balik ke kantor desa.
            </p>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link href="/layanan-surat">
                <Button
                  size="lg"
                  variant="primary"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  className="shadow-lg shadow-ochre/20"
                >
                  Ajukan Surat Sekarang
                </Button>
              </Link>
              <Link href="/cek-status">
                <Button
                  size="lg"
                  variant="outline"
                  leftIcon={<Search className="w-5 h-5 text-ochre" />}
                  className="text-white border-sand/30 hover:bg-white/10"
                >
                  Cek Status Pengajuan
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Coastal Wave Graphic Divider */}
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-sand-light clip-path-wave" />
      </section>

      {/* Quick Stats Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-6 rounded-2xl border border-ocean-mid/15 shadow-coastal flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-ocean-soft flex items-center justify-center text-ocean-mid shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ocean-dark font-serif">100%</p>
              <p className="text-xs text-ocean-mid/70">Layanan Online Gratis</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-ocean-mid/15 shadow-coastal flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-sea-light flex items-center justify-center text-sea-green shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ocean-dark font-serif">1-2 Hari</p>
              <p className="text-xs text-ocean-mid/70">Estimasi Selesai</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-ocean-mid/15 shadow-coastal flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-ochre/15 flex items-center justify-center text-ochre shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ocean-dark font-serif">2 Dusun</p>
              <p className="text-xs text-ocean-mid/70">Wilayah Wotgalih</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-ocean-mid/15 shadow-coastal flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-coral/15 flex items-center justify-center text-coral shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ocean-dark font-serif">Terverifikasi</p>
              <p className="text-xs text-ocean-mid/70">Perangkat Desa Resmi</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ocean-soft text-ocean-mid text-xs font-semibold">
            <Compass className="w-3.5 h-3.5 text-ochre" />
            <span>Layanan Mandiri Warga</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ocean-dark">
            Jenis Surat Administrasi Desa
          </h2>
          <p className="text-sm text-ocean-mid/80">
            Pilih surat yang ingin Anda ajukan. Sistem akan memproses permohonan sesuai standar operasional balai desa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s, idx) => (
            <div
              key={idx}
              className="bg-white/90 p-6 rounded-2xl border border-ocean-mid/15 shadow-coastal hover:shadow-xl hover:border-ochre/40 transition-all duration-300 flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-sand flex items-center justify-center text-ochre group-hover:bg-ochre group-hover:text-white transition-colors">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-bold text-ocean-dark group-hover:text-ochre transition-colors">
                  {s.title}
                </h3>
                <p className="text-xs text-ocean-mid/75 leading-relaxed">{s.desc}</p>
              </div>

              <div className="pt-6">
                <Link href={`/layanan-surat?jenis=${s.code}`}>
                  <Button variant="outline" size="sm" className="w-full justify-between group-hover:bg-ochre group-hover:text-white group-hover:border-transparent">
                    <span>Buat Surat</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4-Step Process Explanation */}
      <section className="bg-ocean-dark text-sand py-16 px-4 sm:px-6 lg:px-8 rounded-3xl max-w-7xl mx-auto shadow-xl">
        <div className="space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-serif text-3xl font-bold text-sand">
              Alur Mudah Pengajuan Surat
            </h2>
            <p className="text-sm text-sand-dark/80">
              Proses administrasi yang sederhana, cepat, dan terukur untuk warga Wotgalih
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((st, idx) => (
              <div
                key={idx}
                className="bg-ocean-mid/30 p-6 rounded-2xl border border-ocean-mid/40 relative space-y-4"
              >
                <span className="font-mono text-3xl font-bold text-ochre">{st.num}</span>
                <h3 className="font-serif text-lg font-bold text-white">{st.title}</h3>
                <p className="text-xs text-sand-dark/80 leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center pt-4">
            <Link href="/layanan-surat">
              <Button variant="primary" size="lg">
                Mulai Buat Surat Sekarang
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
