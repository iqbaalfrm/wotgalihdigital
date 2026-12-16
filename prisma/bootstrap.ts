import { PrismaClient } from '@prisma/client';
import { execSync } from 'node:child_process';
import bcrypt from 'bcryptjs';
import { PERANGKAT_DEFAULT } from '../lib/perangkat-default';

const prisma = new PrismaClient();

async function main() {
  const [admin, berita, agenda, produk, info, pengajuan, perangkat] = await Promise.all([
    prisma.admin.count(),
    prisma.berita.count(),
    prisma.agenda.count(),
    prisma.produkHukum.count(),
    prisma.informasiPublik.count(),
    prisma.pengajuan.count(),
    prisma.perangkatDesa.count(),
  ]);

  const totallyEmpty =
    admin === 0 &&
    berita === 0 &&
    agenda === 0 &&
    produk === 0 &&
    info === 0 &&
    pengajuan === 0;

  if (totallyEmpty) {
    console.log('[bootstrap] Database kosong — menjalankan seed awal...');
    execSync('npx tsx prisma/seed.ts', { stdio: 'inherit', env: process.env });
    if (perangkat === 0) {
      await prisma.perangkatDesa.createMany({ data: PERANGKAT_DEFAULT });
    }
    return;
  }

  if (perangkat === 0) {
    await prisma.perangkatDesa.createMany({ data: PERANGKAT_DEFAULT });
    console.log('[bootstrap] Data perangkat desa bawaan dibuat.');
  }

  if (admin === 0) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
    await prisma.admin.create({
      data: {
        username: 'admin',
        passwordHash,
        nama: 'Administrator Desa',
        role: 'super_admin',
      },
    });
    console.log('[bootstrap] Admin awal dibuat: admin (role super_admin).');
  } else {
    console.log(`[bootstrap] Database siap (${admin} admin, ${berita} berita, ${pengajuan} pengajuan).`);
  }
}

main()
  .catch((err) => {
    console.error('[bootstrap] Gagal:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
