import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for Desa Wotgalih...');

  // Reset existing data
  await prisma.riwayatStatus.deleteMany({});
  await prisma.pengajuan.deleteMany({});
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
