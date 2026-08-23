import React from 'react';
import { MapPin, Users, Award, Shield, CheckCircle } from 'lucide-react';

export default function ProfilPage() {
  const perangkatDesa = [
    {
      nama: 'H. Moh. Slamet, S.Pd',
      jabatan: 'Kepala Desa Wotgalih',
      tugas: 'Penanggung jawab utama penyelenggaraan pemerintahan & pembangunan desa.',
    },
    {
      nama: 'Bambang Haryono, S.IP',
      jabatan: 'Sekretaris Desa',
      tugas: 'Memimpin sekretariat desa dan koordinasi pelayanan administrasi surat.',
    },
    {
      nama: 'Siti Rahmawati, A.Md',
      jabatan: 'Kaur Keuangan & Umum',
      tugas: 'Pengelolaan anggaran desa dan tata usaha administrasi umum.',
    },
    {
      nama: 'Agus Setiawan',
      jabatan: 'Kasi Pelayanan & Kesejahteraan',
      tugas: 'Pengelolaan bantuan sosial warga, kesehatan, dan kegiatan kemasyarakatan.',
    },
    {
      nama: 'Tarjono',
      jabatan: 'Kepala Dusun I (Karanganyar)',
      tugas: 'Pengayom & pembina wilayah administrasi Dusun Karanganyar.',
    },
    {
      nama: 'Supriyanto',
      jabatan: 'Kepala Dusun II (Wotgalih)',
      tugas: 'Pengayom & pembina wilayah administrasi Dusun Wotgalih Timur & Barat.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header Banner */}
      <div className="bg-ocean-dark text-sand p-8 sm:p-12 rounded-3xl space-y-4 shadow-xl relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ochre/20 text-ochre text-xs font-semibold">
          ⚓ Profil Singkat Desa
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-sand">
          Desa Wotgalih, Kecamatan Jatinegara
        </h1>
        <p className="text-sm sm:text-base text-sand-dark/80 max-w-2xl leading-relaxed">
          Kabupaten Tegal, Jawa Tengah. Desa dengan tradisi gotong royong yang kuat, potensi pertanian dan maritim pesisir sungai, serta semangat pelayanan publik modern.
        </p>
      </div>

      {/* Sejarah Desa */}
      <section className="bg-white p-8 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sand flex items-center justify-center text-ochre">
            <Award className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-ocean-dark">
            Sejarah Singkat Desa Wotgalih
          </h2>
        </div>
        <div className="text-sm text-ocean-mid/80 space-y-3 leading-relaxed">
          <p>
            Nama <strong>Wotgalih</strong> berasal dari gabungan kata <em>&quot;Wot&quot;</em> (jembatan/titian) dan <em>&quot;Galih&quot;</em> (hati/inti kayu jati unggulan). Secara historis, kawasan Wotgalih pada masa lampau merupakan jalur perlintasan dan penyeberangan penting yang menghubungkan wilayah perbukitan Jatinegara dengan jalur dataran Kabupaten Tegal.
          </p>
          <p>
            Masyarakat Desa Wotgalih dikenal sangat memegang teguh kearifan lokal, prinsip musyawarah mufakat, serta kebersamaan. Kini dengan berkembangnya teknologi digital, semangat gotong royong tersebut diwujudkan pula melalui sistem pelayanan publik desa berbasis online untuk kemudahan seluruh warga.
          </p>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-ocean-soft p-8 rounded-3xl border border-ocean-mid/20 space-y-4">
          <h3 className="font-serif text-2xl font-bold text-ocean-dark flex items-center gap-2">
            <Shield className="w-6 h-6 text-ochre" /> Visi Desa
          </h3>
          <p className="text-sm text-ocean-dark font-medium italic leading-relaxed bg-white/80 p-4 rounded-2xl border border-ocean-mid/10">
            &quot;Terwujudnya Desa Wotgalih yang Maju, Sejahtera, Transparan, dan Melayani dengan Berlandaskan Gotong Royong dan Nilai Keagamaan.&quot;
          </p>
        </div>

        <div className="bg-sea-light p-8 rounded-3xl border border-sea-green/20 space-y-4">
          <h3 className="font-serif text-2xl font-bold text-ocean-dark flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-sea-green" /> Misi Desa
          </h3>
          <ul className="text-xs sm:text-sm text-ocean-dark space-y-2.5">
            <li className="flex items-start gap-2">
              <span className="text-sea-green font-bold">•</span>
              Meningkatkan kualitas pelayanan publik desa secara cepat dan akuntabel.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-sea-green font-bold">•</span>
              Mendorong kemandirian ekonomi warga melalui UMKM dan sektor pertanian/pesisir.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-sea-green font-bold">•</span>
              Mewujudkan tata kelola pemerintahan desa yang bersih dan berbasis digital.
            </li>
          </ul>
        </div>
      </section>

      {/* Struktur Perangkat Desa */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="font-serif text-3xl font-bold text-ocean-dark">
            Struktur Perangkat Desa Wotgalih
          </h2>
          <p className="text-xs text-ocean-mid/70">
            Aparat pemerintah desa yang siap melayani kebutuhan administrasi warga
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {perangkatDesa.map((p, idx) => (
            <div
              key={idx}
              className="bg-white p-6 rounded-2xl border border-ocean-mid/15 shadow-coastal space-y-3"
            >
              <div className="w-12 h-12 rounded-xl bg-ocean-soft flex items-center justify-center text-ocean-mid font-bold font-serif text-lg">
                {p.nama.charAt(0)}
              </div>
              <div>
                <h4 className="font-serif text-base font-bold text-ocean-dark">{p.nama}</h4>
                <p className="text-xs font-semibold text-ochre">{p.jabatan}</p>
              </div>
              <p className="text-xs text-ocean-mid/70 leading-relaxed pt-2 border-t border-ocean-mid/10">
                {p.tugas}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Location Map Reference */}
      <section className="bg-white p-8 rounded-3xl border border-ocean-mid/15 shadow-coastal space-y-4">
        <div className="flex items-center gap-3">
          <MapPin className="w-6 h-6 text-ochre" />
          <h2 className="font-serif text-2xl font-bold text-ocean-dark">
            Lokasi Balai Desa Wotgalih
          </h2>
        </div>
        <p className="text-xs text-ocean-mid/80">
          Kecamatan Jatinegara, Kabupaten Tegal, Provinsi Jawa Tengah (Kode Pos 52472).
        </p>
        <div className="w-full h-64 bg-sand-dark/30 rounded-2xl flex flex-col items-center justify-center text-ocean-mid p-6 text-center border border-ocean-mid/20">
          <MapPin className="w-10 h-10 text-ochre mb-2 animate-bounce" />
          <p className="font-serif font-bold text-base">Peta Lokasi Desa Wotgalih</p>
          <p className="text-xs text-ocean-mid/70 max-w-sm mt-1">
            Terletak di wilayah Kecamatan Jatinegara, Kabupaten Tegal. Akses jalan utama balai desa dapat dijangkau dari pusat kecamatan.
          </p>
        </div>
      </section>
    </div>
  );
}
