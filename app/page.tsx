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
  MapPin,
  HeartHandshake,
  Wheat,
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

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-ocean-dark text-white pt-16 pb-28 px-4 sm:px-6 lg:px-8 bg-wave-pattern shadow-2xl">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ochre/20 border border-ochre/40 text-ochre text-xs font-semibold tracking-wide glow-ochre">
              <Sparkles className="w-4 h-4" />
              <span>Program Kerja KKN Teknik Informatika - Kab. Tegal</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-sand leading-tight">
              Portal Resmi & Pelayanan <br />
              <span className="text-ochre">Desa Wotgalih</span>
            </h1>

            <p className="text-base sm:text-xl text-sand-dark/90 leading-relaxed font-sans max-w-2xl">
              Sugeng rawuh ing portal informasi desa. Kemudahan layanan pengajuan surat administrasi warga secara online, cepat, dan transparan.
            </p>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link href="/profil">
                <Button
                  size="lg"
                  variant="primary"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  className="shadow-xl shadow-ochre/20"
                >
                  Jelajahi Profil Desa
                </Button>
              </Link>
              <Link href="/layanan-surat">
                <Button
                  size="lg"
                  variant="outline"
                  leftIcon={<FileText className="w-5 h-5 text-ochre" />}
                  className="text-white border-sand/40 hover:bg-white/10"
                >
                  Ajukan Surat Online
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Demographics Floating Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-6 rounded-3xl border border-ocean-mid/15 shadow-coastal flex items-center gap-4 hover-lift">
            <div className="w-12 h-12 rounded-2xl bg-ocean-soft flex items-center justify-center text-ocean-mid shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ocean-dark font-serif">3.420 Jiwa</p>
              <p className="text-xs text-ocean-mid/70">Total Penduduk Desa</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-ocean-mid/15 shadow-coastal flex items-center gap-4 hover-lift">
            <div className="w-12 h-12 rounded-2xl bg-sea-light flex items-center justify-center text-sea-green shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ocean-dark font-serif">2 Dusun</p>
              <p className="text-xs text-ocean-mid/70">Karanganyar & Wotgalih</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-ocean-mid/15 shadow-coastal flex items-center gap-4 hover-lift">
            <div className="w-12 h-12 rounded-2xl bg-ochre/15 flex items-center justify-center text-ochre shrink-0">
              <Wheat className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ocean-dark font-serif">182 Ha</p>
              <p className="text-xs text-ocean-mid/70">Luas Wilayah Desa</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-ocean-mid/15 shadow-coastal flex items-center gap-4 hover-lift">
            <div className="w-12 h-12 rounded-2xl bg-coral/15 flex items-center justify-center text-coral shrink-0">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ocean-dark font-serif">Gratis</p>
              <p className="text-xs text-ocean-mid/70">Pelayanan Surat Warga</p>
            </div>
          </div>
        </div>
      </section>

      {/* Profil Preview Highlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-ocean-mid/15 shadow-coastal grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand text-ocean-dark text-xs font-semibold">
              <Compass className="w-3.5 h-3.5 text-ochre" />
              <span>Tentang Desa Kami</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ocean-dark">
              Mengenal Desa Wotgalih
            </h2>
            <p className="text-sm text-ocean-mid/85 leading-relaxed">
              Desa Wotgalih berlokasi di Kecamatan Jatinegara, Kabupaten Tegal. Nama Wotgalih memiliki makna filosofis mendalam: <em>&quot;Wot&quot;</em> yang berarti jembatan penyeberangan dan <em>&quot;Galih&quot;</em> yang melambangkan kekuatan inti kayu jati serta keikhlasan hati masyarakatnya.
            </p>
            <div className="pt-2">
              <Link href="/profil">
                <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Baca Sejarah & Struktur Lengkap
                </Button>
              </Link>
            </div>
          </div>

          <div className="bg-sand-light p-6 rounded-2xl border border-ochre/30 space-y-4">
            <h3 className="font-serif font-bold text-lg text-ocean-dark flex items-center gap-2">
              <Award className="w-5 h-5 text-ochre" /> Keunggulan Desa Wotgalih
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-ocean-dark">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-sea-green shrink-0 mt-0.5" />
                <span><strong>Tradisi Gotong Royong</strong> yang kental dalam setiap kegiatan sosial kemasyarakatan.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-sea-green shrink-0 mt-0.5" />
                <span><strong>Potensi Komoditas</strong> pertanian sawah irigasi & kerajinan kayu jati galih.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-sea-green shrink-0 mt-0.5" />
                <span><strong>Sistem Persuratan Digital</strong> berbasis online untuk kemudahan warga.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Services Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ocean-soft text-ocean-mid text-xs font-semibold">
            <FileText className="w-3.5 h-3.5 text-ochre" />
            <span>Pelayanan Administrasi Warga</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ocean-dark">
            Layanan Surat Administrasi
          </h2>
          <p className="text-sm text-ocean-mid/80">
            Ajukan surat kebutuhan Anda secara mandiri dari mana saja melalui form online.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s, idx) => (
            <div
              key={idx}
              className="bg-white/90 p-6 rounded-3xl border border-ocean-mid/15 shadow-coastal hover-lift flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-sand flex items-center justify-center text-ochre group-hover:bg-ochre group-hover:text-white transition-colors">
                  <FileText className="w-6 h-6" />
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
    </div>
  );
}
