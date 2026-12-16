import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for Desa Wotgalih...');

  // Reset existing data
  await prisma.riwayatStatus.deleteMany({});
  await prisma.pengajuan.deleteMany({});
  await prisma.berita.deleteMany({});
  await prisma.agenda.deleteMany({});
  await prisma.produkHukum.deleteMany({});
  await prisma.informasiPublik.deleteMany({});
  await prisma.layananSurat.deleteMany({});
  await prisma.admin.deleteMany({});

  // 1. Create Default Admin
  const passwordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.create({
    data: {
      username: 'admin',
      passwordHash: passwordHash,
      nama: 'Bambang Haryono, S.IP',
      role: 'perangkat_desa',
    },
  });

  console.log(`✅ Admin created: ${admin.username} (${admin.nama})`);

  // 2. Create Sample Pengajuan Surat
  const sampleData = [
    {
      nomorPengajuan: 'WGL-2026-0001',
      nama: 'Budi Santoso',
      nik: '3328011504890001',
      noHp: '081234567890',
      alamat: 'RT 02 / RW 01, Dusun Karanganyar, Desa Wotgalih',
      jenisSurat: 'domisili',
      keperluan: 'Persyaratan kelengkapan pendaftaran pekerjaan di Tegal',
      status: 'selesai',
      riwayat: [
        { status: 'diajukan', catatan: 'Permohonan berhasil dibuat oleh warga', diprosesOleh: null },
        { status: 'diproses', catatan: 'Dokumen diverifikasi oleh perangkat desa', diprosesOleh: 'Bambang Haryono, S.IP' },
        { status: 'disetujui', catatan: 'Surat telah ditandatangani Kepala Desa', diprosesOleh: 'Bambang Haryono, S.IP' },
        { status: 'selesai', catatan: 'Surat telah diambil di Kantor Desa Wotgalih', diprosesOleh: 'Bambang Haryono, S.IP' },
      ],
    },
    {
      nomorPengajuan: 'WGL-2026-0002',
      nama: 'Siti Aminah',
      nik: '3328015208920002',
      noHp: '085678901234',
      alamat: 'RT 05 / RW 02, Dusun Wotgalih Barat, Desa Wotgalih',
      jenisSurat: 'keterangan_usaha',
      keperluan: 'Pengajuan kredit usaha KUR Bank BRI cabang Jatinegara',
      status: 'diproses',
      riwayat: [
        { status: 'diajukan', catatan: 'Permohonan berhasil dibuat oleh warga', diprosesOleh: null },
        { status: 'diproses', catatan: 'Berkas usaha warung kelontong sedang diinspeksi lokasi', diprosesOleh: 'Bambang Haryono, S.IP' },
      ],
    },
    {
      nomorPengajuan: 'WGL-2026-0003',
      nama: 'Ahmad Dahlan',
      nik: '3328011210950003',
      noHp: '087890123456',
      alamat: 'RT 01 / RW 01, Dusun Karanganyar, Desa Wotgalih',
      jenisSurat: 'pengantar_nikah',
      keperluan: 'Persyaratan akad nikah di KUA Kecamatan Jatinegara',
      status: 'diajukan',
      riwayat: [
        { status: 'diajukan', catatan: 'Permohonan berhasil dibuat oleh warga', diprosesOleh: null },
      ],
    },
    {
      nomorPengajuan: 'WGL-2026-0004',
      nama: 'Dewi Kartika',
      nik: '3328016411980004',
      noHp: '082123456789',
      alamat: 'RT 03 / RW 02, Dusun Wotgalih Timur, Desa Wotgalih',
      jenisSurat: 'tidak_mampu',
      keperluan: 'Permohonan keringanan biaya pengobatan rumah sakit',
      status: 'ditolak',
      riwayat: [
        { status: 'diajukan', catatan: 'Permohonan berhasil dibuat oleh warga', diprosesOleh: null },
        { status: 'ditolak', catatan: 'Foto KTP dan Kartu Keluarga tidak terbaca jernih. Harap ajukan ulang dengan foto terang.', diprosesOleh: 'Bambang Haryono, S.IP' },
      ],
    },
  ];

  for (const item of sampleData) {
    const { riwayat, ...pengajuanData } = item;
    const pengajuan = await prisma.pengajuan.create({
      data: {
        ...pengajuanData,
        riwayat: {
          create: riwayat,
        },
      },
    });
    console.log(`✅ Sample pengajuan created: ${pengajuan.nomorPengajuan} (${pengajuan.nama} - ${pengajuan.status})`);
  }

  // 3. Seed katalog layanan surat (batch 1)
  const layananSuratA = [
    {
      kode: 'domisili',
      nama: 'Surat Keterangan Domisili',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Bukti tempat tinggal resmi bagi warga Desa Wotgalih untuk keperluan kerja, sekolah, atau administrasi lain.',
      persyaratan: ['KTP asli dan fotokopi', 'Kartu Keluarga', 'Surat pengantar RT/RW'],
      prosedur: [
        'Isi formulir pengajuan online',
        'Unggah KTP dan KK',
        'Verifikasi oleh perangkat desa',
        'Ambil surat di kantor desa',
      ],
      slaHari: 2,
    },
    {
      kode: 'pengantar_ktp',
      nama: 'Surat Pengantar KTP/KK',
      kategori: 'Surat Pengantar',
      deskripsi:
        'Pengantar pembuatan atau perbaikan KTP dan Kartu Keluarga di kantor kecamatan.',
      persyaratan: ['KTP lama atau KK', 'Fotokopi akta kelahiran', 'Surat pengantar RT/RW'],
      prosedur: [
        'Isi formulir online',
        'Unggah dokumen pendukung',
        'Verifikasi perangkat desa',
        'Bawa surat ke kecamatan',
      ],
      slaHari: 2,
    },
    {
      kode: 'keterangan_usaha',
      nama: 'Surat Keterangan Usaha (SKU)',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Keterangan legalitas usaha warga untuk pengajuan KUR, izin usaha, dan kebutuhan perbankan.',
      persyaratan: ['KTP pemilik usaha', 'Kartu Keluarga', 'Foto lokasi atau surat pengantar RT/RW'],
      prosedur: [
        'Isi formulir online',
        'Unggah KTP dan foto usaha',
        'Verifikasi perangkat desa',
        'Ambil surat di kantor desa',
      ],
      slaHari: 3,
    },
    {
      kode: 'tidak_mampu',
      nama: 'Surat Keterangan Tidak Mampu (SKTM)',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Keterangan ekonomi untuk keringanan biaya medis, pendidikan, dan persyaratan bantuan sosial.',
      persyaratan: ['KTP dan KK', 'Surat pengantar RT/RW', 'Dokumen pendukung kondisi ekonomi'],
      prosedur: [
        'Isi formulir online',
        'Unggah KTP, KK, dan pengantar RT/RW',
        'Verifikasi perangkat desa',
        'Ambil surat di kantor desa',
      ],
      slaHari: 3,
    },
    {
      kode: 'pengantar_nikah',
      nama: 'Surat Pengantar Nikah',
      kategori: 'Surat Pengantar',
      deskripsi:
        'Kelengkapan administrasi calon pengantin ke KUA Kecamatan Jatinegara.',
      persyaratan: ['KTP dan KK calon pengantin', 'Akta kelahiran', 'Surat pengantar RT/RW'],
      prosedur: [
        'Isi formulir online',
        'Unggah KTP, KK, dan akta',
        'Verifikasi perangkat desa',
        'Bawa surat ke KUA',
      ],
      slaHari: 3,
    },
    {
      kode: 'kehilangan',
      nama: 'Surat Keterangan Kehilangan',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Keterangan kehilangan dokumen atau barang untuk keperluan laporan kepolisian.',
      persyaratan: ['KTP pelapor', 'Kartu Keluarga', 'Surat pengantar RT/RW'],
      prosedur: [
        'Isi formulir online',
        'Unggah KTP dan KK',
        'Verifikasi perangkat desa',
        'Ambil surat untuk laporan polisi',
      ],
      slaHari: 2,
    },
  ];

  await prisma.layananSurat.createMany({ data: layananSuratA });

  // 4. Seed katalog layanan surat (batch 2)
  const layananSuratB = [
    {
      kode: 'kelahiran',
      nama: 'Surat Keterangan Kelahiran',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Keterangan kelahiran untuk pengurusan akta kelahiran di kantor catatan sipil.',
      persyaratan: ['KTP orang tua', 'Kartu Keluarga', 'Surat keterangan lahir dari bidan/rumah sakit'],
      prosedur: [
        'Isi formulir online',
        'Unggah KTP, KK, dan surat lahir',
        'Verifikasi perangkat desa',
        'Ambil surat untuk akta kelahiran',
      ],
      slaHari: 3,
    },
    {
      kode: 'kematian',
      nama: 'Surat Keterangan Kematian',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Keterangan kematian untuk pengurusan akta kematian dan administrasi warisan.',
      persyaratan: ['KTP almarhum/almarhumah', 'Kartu Keluarga', 'Surat keterangan dari rumah sakit atau RT/RW'],
      prosedur: [
        'Isi formulir online',
        'Unggah KTP, KK, dan surat keterangan',
        'Verifikasi perangkat desa',
        'Ambil surat untuk akta kematian',
      ],
      slaHari: 3,
    },
    {
      kode: 'pindah',
      nama: 'Surat Keterangan Pindah',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Keterangan pindah domisili untuk pengurusan administrasi kependudukan di wilayah tujuan.',
      persyaratan: ['KTP dan KK', 'Surat pengantar RT/RW', 'Alamat tujuan pindah'],
      prosedur: [
        'Isi formulir online',
        'Unggah KTP, KK, dan pengantar RT/RW',
        'Verifikasi perangkat desa',
        'Ambil surat pindah',
      ],
      slaHari: 3,
    },
    {
      kode: 'belum_menikah',
      nama: 'Surat Keterangan Belum Menikah',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Keterangan status belum menikah untuk persyaratan kerja, pendidikan, atau administrasi lain.',
      persyaratan: ['KTP dan KK', 'Akta kelahiran', 'Surat pengantar RT/RW'],
      prosedur: [
        'Isi formulir online',
        'Unggah KTP, KK, dan akta',
        'Verifikasi perangkat desa',
        'Ambil surat di kantor desa',
      ],
      slaHari: 2,
    },
    {
      kode: 'penghasilan',
      nama: 'Surat Keterangan Penghasilan',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Keterangan penghasilan untuk pengajuan kredit, beasiswa, atau kebutuhan administrasi lain.',
      persyaratan: ['KTP dan KK', 'Surat keterangan kerja/usaha', 'Surat pengantar RT/RW'],
      prosedur: [
        'Isi formulir online',
        'Unggah dokumen pendukung',
        'Verifikasi perangkat desa',
        'Ambil surat di kantor desa',
      ],
      slaHari: 3,
    },
    {
      kode: 'lainnya',
      nama: 'Surat Keterangan Lainnya',
      kategori: 'Surat Keterangan',
      deskripsi:
        'Layanan administrasi umum sesuai kebutuhan spesifik warga Desa Wotgalih.',
      persyaratan: ['KTP dan KK', 'Surat pengantar RT/RW', 'Dokumen pendukung sesuai kebutuhan'],
      prosedur: [
        'Isi formulir online',
        'Unggah dokumen pendukung',
        'Verifikasi perangkat desa',
        'Ambil surat di kantor desa',
      ],
      slaHari: 3,
    },
  ];

  await prisma.layananSurat.createMany({ data: layananSuratB });
  console.log(`✅ ${layananSuratA.length + layananSuratB.length} layanan surat seeded`);

  // 5. Seed berita
  await prisma.berita.createMany({
    data: [
      {
        slug: 'musyawarah-desa-penyusunan-rkpdes-2027',
        judul: 'Musyawarah Desa Penyusunan RKPDes 2027',
        ringkasan:
          'Pemerintah Desa Wotgalih menggelar musyawarah desa untuk menyusun rencana kerja pembangunan tahun 2027 bersama warga dan lembaga desa.',
        konten:
          'Pemerintah Desa Wotgalih menggelar musyawarah desa penyusunan Rencana Kerja Pemerintah Desa (RKPDes) tahun 2027 di Balai Desa Wotgalih.\n\nMusyawarah dihadiri oleh perangkat desa, anggota BPD, ketua RT/RW, serta perwakilan kelompok masyarakat. Agenda utama adalah menjaring usulan prioritas pembangunan dari setiap dusun.\n\nUsulan yang masuk akan dibahas lebih lanjut dalam rapat kerja pemerintah desa sebelum ditetapkan menjadi dokumen perencanaan. Warga dapat menyampaikan masukan melalui perangkat desa atau forum musyawarah dusun.',
        kategori: 'Musyawarah Desa',
        penulis: 'Operator Desa',
        status: 'published',
        publishedAt: new Date('2026-12-10T08:00:00+07:00'),
      },
      {
        slug: 'kerja-bakti-normalisasi-saluran-irigasi',
        judul: 'Kerja Bakti Normalisasi Saluran Irigasi',
        ringkasan:
          'Warga bersama kelompok tani melaksanakan kerja bakti membersihkan saluran irigasi untuk menjaga pasokan air menjelang musim tanam.',
        konten:
          'Warga Desa Wotgalih bersama kelompok tani melaksanakan kerja bakti normalisasi saluran irigasi di area persawahan Dusun Karanganyar.\n\nKegiatan ini bertujuan membersihkan endapan tanah dan tumbuhan liar yang menghambat aliran air ke sawah. Partisipasi warga cukup tinggi, terutama dari petani yang mengandalkan irigasi untuk musim tanam berikutnya.\n\nPemerintah desa mengapresiasi semangat gotong royong warga dan mengajak seluruh pihak untuk menjaga kebersihan saluran air secara berkelanjutan.',
        kategori: 'Kegiatan Desa',
        penulis: 'Operator Desa',
        status: 'published',
        publishedAt: new Date('2026-12-07T09:30:00+07:00'),
      },
      {
        slug: 'pelatihan-umkm-dan-pemasaran-digital',
        judul: 'Pelatihan UMKM dan Pemasaran Digital',
        ringkasan:
          'Pelaku usaha mikro Desa Wotgalih mengikuti pelatihan pemasaran digital untuk memperluas jangkauan produk lokal.',
        konten:
          'Pelaku usaha mikro, kecil, dan menengah Desa Wotgalih mengikuti pelatihan pemasaran digital yang diselenggarakan di Balai Desa.\n\nMateri pelatihan mencakup pembuatan foto produk, penulisan deskripsi, penggunaan media sosial, serta pencatatan penjualan sederhana. Peserta juga mempraktikkan langsung pembuatan katalog produk.\n\nPemerintah desa berharap pelatihan ini membantu produk lokal seperti olahan kayu, makanan ringan, dan hasil pertanian menjangkau pasar yang lebih luas.',
        kategori: 'Pemberdayaan',
        penulis: 'Operator Desa',
        status: 'published',
        publishedAt: new Date('2026-12-03T10:00:00+07:00'),
      },
      {
        slug: 'posyandu-rutin-pemeriksaan-kesehatan-warga',
        judul: 'Posyandu Rutin dan Pemeriksaan Kesehatan Warga',
        ringkasan:
          'Posyandu Desa Wotgalih melaksanakan pemeriksaan kesehatan rutin bagi balita, ibu hamil, dan lansia.',
        konten:
          'Posyandu Desa Wotgalih melaksanakan kegiatan pemeriksaan kesehatan rutin bagi balita, ibu hamil, dan lansia.\n\nLayanan yang diberikan meliputi penimbangan berat badan, pengukuran tinggi badan, pemeriksaan tekanan darah, serta penyuluhan gizi. Kader posyandu juga mencatat perkembangan kesehatan peserta.\n\nWarga diimbau memanfaatkan layanan posyandu secara rutin dan berkonsultasi dengan kader atau tenaga kesehatan apabila menemukan keluhan.',
        kategori: 'Kesehatan',
        penulis: 'Operator Desa',
        status: 'published',
        publishedAt: new Date('2026-11-28T08:30:00+07:00'),
      },
    ],
  });
  console.log('✅ Berita seeded');

  // 6. Seed agenda
  await prisma.agenda.createMany({
    data: [
      {
        judul: 'Musyawarah Desa Penyusunan RKPDes 2027',
        deskripsi:
          'Musyawarah bersama BPD, RT/RW, dan tokoh masyarakat untuk menetapkan prioritas pembangunan tahun 2027.',
        kategori: 'Musyawarah',
        lokasi: 'Balai Desa Wotgalih',
        mulai: new Date('2026-12-20T08:00:00+07:00'),
        selesai: new Date('2026-12-20T12:00:00+07:00'),
        status: 'akan_datang',
      },
      {
        judul: 'Posyandu Balita dan Lansia',
        deskripsi:
          'Pemeriksaan kesehatan rutin, penimbangan balita, dan penyuluhan gizi untuk warga Desa Wotgalih.',
        kategori: 'Kesehatan',
        lokasi: 'Posyandu Desa Wotgalih',
        mulai: new Date('2026-12-18T08:00:00+07:00'),
        selesai: new Date('2026-12-18T11:00:00+07:00'),
        status: 'akan_datang',
      },
      {
        judul: 'Kerja Bakti Normalisasi Saluran Irigasi',
        deskripsi:
          'Kerja bakti bersama kelompok tani membersihkan saluran irigasi di area persawahan Dusun Karanganyar.',
        kategori: 'Pembangunan',
        lokasi: 'Dusun Karanganyar',
        mulai: new Date('2026-12-07T07:00:00+07:00'),
        selesai: new Date('2026-12-07T11:00:00+07:00'),
        status: 'selesai',
      },
    ],
  });
  console.log('✅ Agenda seeded');

  // 7. Seed produk hukum
  await prisma.produkHukum.createMany({
    data: [
      {
        slug: 'perdes-apbdes-2026',
        judul: 'Peraturan Desa tentang Anggaran Pendapatan dan Belanja Desa Tahun 2026',
        jenis: 'Peraturan Desa',
        nomor: '01',
        tahun: 2026,
        status: 'berlaku',
        tanggalDitetapkan: new Date('2025-12-28T00:00:00+07:00'),
        ringkasan:
          'Penetapan APBDes Desa Wotgalih tahun anggaran 2026 yang menjadi dasar pelaksanaan pembangunan dan pelayanan desa.',
      },
      {
        slug: 'perdes-rkpdes-2026',
        judul: 'Peraturan Desa tentang Rencana Kerja Pemerintah Desa Tahun 2026',
        jenis: 'Peraturan Desa',
        nomor: '02',
        tahun: 2026,
        status: 'berlaku',
        tanggalDitetapkan: new Date('2025-12-30T00:00:00+07:00'),
        ringkasan:
          'Dokumen perencanaan kegiatan pembangunan dan pemberdayaan masyarakat Desa Wotgalih tahun 2026.',
      },
      {
        slug: 'sk-kades-tim-pelaksana-kegiatan-2026',
        judul: 'Keputusan Kepala Desa tentang Tim Pelaksana Kegiatan Tahun 2026',
        jenis: 'Keputusan Kepala Desa',
        nomor: '05',
        tahun: 2026,
        status: 'berlaku',
        tanggalDitetapkan: new Date('2026-01-05T00:00:00+07:00'),
        ringkasan:
          'Penetapan tim pelaksana kegiatan pembangunan desa tahun anggaran 2026.',
      },
    ],
  });
  console.log('✅ Produk hukum seeded');

  // 8. Seed informasi publik
  await prisma.informasiPublik.createMany({
    data: [
      {
        slug: 'rpjmdes-wotgalih',
        judul: 'Ringkasan RPJMDes Desa Wotgalih',
        kategori: 'Perencanaan',
        ringkasan:
          'Ringkasan arah kebijakan pembangunan jangka menengah Desa Wotgalih beserta prioritas program.',
        konten:
          'Rencana Pembangunan Jangka Menengah Desa (RPJMDes) menjadi pedoman arah kebijakan pembangunan Desa Wotgalih selama periode kepemimpinan kepala desa.\n\nDokumen ini memuat visi, misi, prioritas program, serta indikator capaian pembangunan. Warga dapat mempelajari ringkasan dokumen melalui halaman informasi publik ini.\n\nUntuk memperoleh dokumen lengkap, silakan menghubungi kantor desa atau mengajukan permintaan informasi melalui prosedur yang berlaku.',
        publishedAt: new Date('2026-01-10T08:00:00+07:00'),
      },
      {
        slug: 'laporan-apbdes-2025',
        judul: 'Ringkasan Laporan Realisasi APBDes 2025',
        kategori: 'Keuangan',
        ringkasan:
          'Ringkasan pendapatan, belanja, dan pembiayaan Desa Wotgalih tahun anggaran 2025.',
        konten:
          'Laporan realisasi APBDes tahun 2025 memuat informasi pendapatan, belanja, dan pembiayaan yang telah dilaksanakan oleh Pemerintah Desa Wotgalih.\n\nDokumen ini disusun sebagai bentuk transparansi dan akuntabilitas pengelolaan keuangan desa kepada masyarakat.\n\nWarga dapat meminta salinan dokumen melalui kantor desa sesuai prosedur permintaan informasi publik.',
        publishedAt: new Date('2026-02-15T08:00:00+07:00'),
      },
      {
        slug: 'prosedur-permintaan-informasi-publik',
        judul: 'Prosedur Permintaan Informasi Publik',
        kategori: 'PPID',
        ringkasan:
          'Tata cara mengajukan permintaan informasi publik dan dokumen desa.',
        konten:
          'Warga dapat mengajukan permintaan informasi publik dengan mengisi formulir permintaan di kantor desa atau melalui kanal layanan yang tersedia.\n\nPermintaan akan diverifikasi dan diproses sesuai ketentuan keterbukaan informasi publik. Informasi yang bersifat pribadi atau dikecualikan dapat dibatasi sesuai peraturan.\n\nUntuk bantuan lebih lanjut, silakan hubungi kantor Desa Wotgalih pada jam layanan.',
        publishedAt: new Date('2026-03-01T08:00:00+07:00'),
      },
    ],
  });
  console.log('✅ Informasi publik seeded');

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
