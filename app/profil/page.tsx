'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Users,
  Award,
  Shield,
  CheckCircle2,
  TreePine,
  Wheat,
  Fish,
  Building2,
  PhoneCall,
  ChevronRight,
  BookOpen,
  Compass,
  Sparkles,
  Map,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function ProfilPage() {
  const [activeTab, setActiveTab] = useState<'sejarah' | 'visi' | 'perangkat' | 'potensi' | 'wilayah'>('sejarah');

  const statsDemografi = [
    { label: 'Total Penduduk', value: '3.420 Jiwa', sub: 'Laki-laki: 1.740 | Perempuan: 1.680' },
    { label: 'Jumlah Kepala Keluarga', value: '980 KK', sub: 'Tersebar di 2 Dusun Utama' },
    { label: 'Wilayah RT / RW', value: '12 RT / 4 RW', sub: 'Dusun Karanganyar & Wotgalih' },
    { label: 'Luas Wilayah Desa', value: '182 Hektar', sub: 'Pemukiman & Lahan Pertanian' },
  ];

  const perangkatDesa = [
    {
      nama: 'H. Moh. Slamet, S.Pd',
      jabatan: 'Kepala Desa Wotgalih',
      periode: '2020 - 2026',
      fotoBg: 'from-ochre to-ochre-hover',
      tugas: 'Penanggung jawab utama penyelenggaraan pemerintahan, pembangunan, dan pengayom warga desa.',
      wa: '081234567801',
    },
    {
      nama: 'Bambang Haryono, S.IP',
      jabatan: 'Sekretaris Desa (Sekdes)',
      periode: 'Aparatur Resmi',
      fotoBg: 'from-ocean-mid to-ocean-dark',
      tugas: 'Koordinator sekretariat desa, pengelola tata usaha, dan penanggung jawab pelayanan persuratan digital.',
      wa: '081234567802',
    },
    {
      nama: 'Siti Rahmawati, A.Md',
      jabatan: 'Kaur Keuangan & Umum',
      periode: 'Aparatur Resmi',
      fotoBg: 'from-sea-green to-ocean-mid',
      tugas: 'Pengelolaan kas APBDesa, administrasi barang milik desa, serta kearsipan umum.',
      wa: '081234567803',
    },
    {
      nama: 'Agus Setiawan',
      jabatan: 'Kasi Pelayanan & Kesejahteraan',
      periode: 'Aparatur Resmi',
      fotoBg: 'from-ochre to-ocean-dark',
      tugas: 'Pengelolaan bantuan sosial warga (PKH/BLT), pemberdayaan masyarakat, dan urusan kesehatan.',
      wa: '081234567804',
    },
    {
      nama: 'Tarjono',
      jabatan: 'Kepala Dusun I (Karanganyar)',
      periode: 'Aparatur Resmi',
      fotoBg: 'from-ocean-dark to-ocean-mid',
      tugas: 'Pembina wilayah kemasyarakatan dan pelayanan warga Dusun Karanganyar (RT 01 - RT 06).',
      wa: '081234567805',
    },
    {
      nama: 'Supriyanto',
      jabatan: 'Kepala Dusun II (Wotgalih)',
      periode: 'Aparatur Resmi',
      fotoBg: 'from-ocean-mid to-sea-green',
      tugas: 'Pembina wilayah kemasyarakatan Dusun Wotgalih Timur & Barat (RT 07 - RT 12).',
      wa: '081234567806',
    },
  ];

  const potensiDesa = [
    {
      title: 'Pertanian Padi & Palawija',
      category: 'Sektor Utama',
      icon: Wheat,
      desc: 'Lahan sawah seluas 110 hektar menghasilkan komoditas padi kualitas unggul dan jagung palawija yang menyuplai pasar Jatinegara dan Tegal.',
    },
    {
      title: 'Kerajinan Olahan Kayu Jati',
      category: 'Kerajinan Lokal',
      icon: TreePine,
      desc: 'Warisan tradisi pengolahan kayu jati galih untuk perabot rumah tangga, ukiran khas Tegal, dan bahan bangunan berkualitas tinggi.',
    },
    {
      title: 'Perikanan Darat & Sungai',
      category: 'Perekonomian Pesisir',
      icon: Fish,
      desc: 'Budi daya ikan lele, gurame, serta penangkapan ikan air tawar di aliran sungai wilayah Jatinegara yang menyokong pendapatan warga.',
    },
  ];

  return (
    <div className="space-y-12 pb-20">
      {/* Header Banner Section */}
      <section className="relative overflow-hidden bg-ocean-dark text-sand py-16 px-4 sm:px-6 lg:px-8 bg-wave-pattern shadow-xl">
        <div className="max-w-7xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ochre/20 border border-ochre/40 text-ochre text-xs font-semibold tracking-wide">
            <Compass className="w-4 h-4" />
            <span>Portal Informasi Resmi Desa Wotgalih</span>
          </div>

          <div className="max-w-3xl space-y-4">
            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-sand leading-tight">
              Profil & Potensi Desa Wotgalih
            </h1>
            <p className="text-base sm:text-lg text-sand-dark/90 leading-relaxed">
              Mengenal lebih dekat sejarah, struktur tata kelola pemerintahan, potensi ekonomi warga, serta letak geografis Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal.
            </p>
          </div>
        </div>
      </section>

      {/* Demographics Metric Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {statsDemografi.map((st, i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-2 hover-lift"
            >
              <span className="text-xs font-semibold text-ocean-mid/70 block uppercase tracking-wider">
                {st.label}
              </span>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-ocean-dark">{st.value}</p>
              <p className="text-[11px] text-ochre font-medium">{st.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Profile Navigation Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center gap-2 bg-sand p-2 rounded-2xl border border-ochre/30">
          {[
            { id: 'sejarah', label: '📜 Sejarah & Asal Usul' },
            { id: 'visi', label: '🎯 Visi & Misi' },
            { id: 'perangkat', label: '👥 Perangkat Desa' },
            { id: 'potensi', label: '🌾 Potensi Desa' },
            { id: 'wilayah', label: '🗺️ Peta & Dusun' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-ocean-dark text-sand shadow-md'
                  : 'text-ocean-dark hover:bg-white/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Sejarah & Asal Usul */}
        {activeTab === 'sejarah' && (
          <div className="bg-white p-8 sm:p-12 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3 pb-6 border-b border-ocean-mid/10">
              <div className="w-12 h-12 rounded-2xl bg-sand flex items-center justify-center text-ochre">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ocean-dark">
                  Sejarah Asal Usul Nama Wotgalih
                </h2>
                <p className="text-xs text-ocean-mid/70">
                  Nilai historis dan filosofi pendirian Desa Wotgalih
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-sm text-ocean-mid/85 leading-relaxed">
              <div className="lg:col-span-2 space-y-4">
                <p className="text-base font-semibold text-ocean-dark">
                  Nama <strong>Wotgalih</strong> berasal dari gabungan dua kata bahasa Jawa kuno: <em>&quot;Wot&quot;</em> (jembatan penyeberangan) dan <em>&quot;Galih&quot;</em> (inti kayu jati berkualitas unggul).
                </p>
                <p>
                  Secara historis pada era lampau, kawasan Desa Wotgalih merupakan titik perlintasan penting yang menghubungkan wilayah perbukitan dataran tinggi Kecamatan Jatinegara dengan jalur perdagangan dataran rendah Kabupaten Tegal. Titian penyeberangan awal desa dibuat menggunakan kayu jati galih yang kokoh dan tidak lapuk oleh lintasan arus sungai.
                </p>
                <p>
                  Karakteristik kayu <em>Galih</em> yang kuat dan tahan cuaca ini mengilhami para pendiri desa agar masyarakat Wotgalih senantiasa memiliki pendirian yang teguh, hati yang bersih (galihing ati), dan semangat gotong royong dalam menghadapi setiap tantangan zaman.
                </p>
              </div>

              <div className="bg-sand-light p-6 rounded-2xl border border-ochre/30 space-y-4 self-start">
                <h4 className="font-serif font-bold text-ocean-dark flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-ochre" /> Filosofi Wotgalih
                </h4>
                <blockquote className="text-xs italic text-ocean-mid border-l-2 border-ochre pl-3 py-1">
                  &quot;Wot minangka sasmitaning pambudi, Galih minangka bakete karsa.&quot;
                </blockquote>
                <p className="text-xs text-ocean-mid/80">
                  Maknanya: Menjadi jembatan kebaikan dan pertolongan bagi sesama dengan niat dan kehendak hati yang tulus mulia.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Visi & Misi */}
        {activeTab === 'visi' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-ocean-dark text-sand p-8 sm:p-12 rounded-3xl shadow-xl space-y-4 border border-ocean-mid/30">
              <span className="text-xs font-mono text-ochre uppercase tracking-wider">
                Visi Utama Pemerintahan Desa
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-sand">
                &quot;Terwujudnya Desa Wotgalih yang Maju, Sejahtera, Transparan, dan Melayani Berlandaskan Nilai Gotong Royong.&quot;
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: '01',
                  title: 'Pelayanan Publik Transparan',
                  desc: 'Mewujudkan digitalisasi administrasi desa yang cepat, akuntabel, dan bebas biaya pungutan liar.',
                },
                {
                  num: '02',
                  title: 'Pemberdayaan Ekonomi Warga',
                  desc: 'Meningkatkan pendapatan kelompok tani, peternak, UMKM olahan kayu jati, dan budi daya ikan darat.',
                },
                {
                  num: '03',
                  title: 'Infrastruktur & Lingkungan',
                  desc: 'Memperbaiki akses sarana jembatan dusun, jalan pertanian, drainase, dan kebersihan lingkungan desa.',
                },
              ].map((m, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-3">
                  <span className="font-mono text-2xl font-bold text-ochre">{m.num}</span>
                  <h3 className="font-serif text-lg font-bold text-ocean-dark">{m.title}</h3>
                  <p className="text-xs text-ocean-mid/80 leading-relaxed">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Struktur Perangkat Desa */}
        {activeTab === 'perangkat' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="font-serif text-3xl font-bold text-ocean-dark">
                Struktur Perangkat Desa Wotgalih
              </h2>
              <p className="text-xs text-ocean-mid/70">
                Aparatur pemerintah desa yang siap memberikan pelayanan administrasi dan pembinaan warga
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {perangkatDesa.map((p, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-3xl border border-ocean-mid/15 shadow-coastal overflow-hidden flex flex-col justify-between hover-lift"
                >
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${p.fotoBg} text-white flex items-center justify-center font-serif text-xl font-bold shadow-md`}
                      >
                        {p.nama.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-serif text-base font-bold text-ocean-dark leading-snug">
                          {p.nama}
                        </h3>
                        <p className="text-xs font-semibold text-ochre">{p.jabatan}</p>
                        <span className="text-[10px] text-ocean-mid/60 font-mono">{p.periode}</span>
                      </div>
                    </div>

                    <p className="text-xs text-ocean-mid/80 leading-relaxed pt-3 border-t border-ocean-mid/10">
                      {p.tugas}
                    </p>
                  </div>

                  <div className="p-4 bg-sand-light border-t border-ocean-mid/10 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-ocean-mid">WA Resmi Desa</span>
                    <a
                      href={`https://wa.me/62${p.wa.slice(1)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-sea-green hover:underline"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Hubungi WA</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Potensi Desa */}
        {activeTab === 'potensi' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="font-serif text-3xl font-bold text-ocean-dark">
                Potensi Komoditas & Perekonomian
              </h2>
              <p className="text-xs text-ocean-mid/70">
                Sektor mata pencaharian utama warga Desa Wotgalih
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {potensiDesa.map((pt, i) => {
                const Icon = pt.icon;
                return (
                  <div key={i} className="bg-white p-8 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-4 hover-lift">
                    <div className="w-12 h-12 rounded-2xl bg-sand flex items-center justify-center text-ochre">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-ochre bg-ochre/10 px-2.5 py-1 rounded-full inline-block">
                      {pt.category}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-ocean-dark">{pt.title}</h3>
                    <p className="text-xs text-ocean-mid/80 leading-relaxed">{pt.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 5: Peta & Wilayah Dusun */}
        {activeTab === 'wilayah' && (
          <div className="bg-white p-8 sm:p-12 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3 pb-6 border-b border-ocean-mid/10">
              <div className="w-12 h-12 rounded-2xl bg-sand flex items-center justify-center text-ochre">
                <Map className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ocean-dark">
                  Wilayah Pembagian Dusun & Batas Desa
                </h2>
                <p className="text-xs text-ocean-mid/70">
                  Desa Wotgalih terbagi menjadi 2 dusun administratif utama
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4 bg-sand-light p-6 rounded-2xl border border-ochre/30">
                <h3 className="font-serif font-bold text-lg text-ocean-dark flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-ochre" /> Dusun I (Karanganyar)
                </h3>
                <p className="text-xs text-ocean-mid/80 leading-relaxed">
                  Wilayah bagian barat desa yang terdiri dari RT 01 sampai RT 06. Pusat kegiatan pertanian sawah irigasi dan kerajinan kayu jati.
                </p>
                <div className="text-xs font-mono text-ocean-dark bg-white p-3 rounded-xl border border-ocean-mid/10">
                  Kepala Dusun: <strong>Tarjono</strong>
                </div>
              </div>

              <div className="space-y-4 bg-sand-light p-6 rounded-2xl border border-ochre/30">
                <h3 className="font-serif font-bold text-lg text-ocean-dark flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-ochre" /> Dusun II (Wotgalih Timur & Barat)
                </h3>
                <p className="text-xs text-ocean-mid/80 leading-relaxed">
                  Wilayah bagian timur desa yang terdiri dari RT 07 sampai RT 12. Lokasi kompleks Kantor Balai Desa Wotgalih dan pusat perikanan air tawar.
                </p>
                <div className="text-xs font-mono text-ocean-dark bg-white p-3 rounded-xl border border-ocean-mid/10">
                  Kepala Dusun: <strong>Supriyanto</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
