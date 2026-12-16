import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export async function generateNomorPengajuan(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const prefix = `WGL-${currentYear}-`;

  // Format nomor memiliki lebar tetap, sehingga urutan leksikografis
  // sama dengan urutan nomor urut pada tahun berjalan.
  const latest = await prisma.pengajuan.findFirst({
    where: {
      nomorPengajuan: {
        startsWith: prefix,
      },
    },
    orderBy: {
      nomorPengajuan: 'desc',
    },
    select: {
      nomorPengajuan: true,
    },
  });

  let nextSeq = 1;

  if (latest && latest.nomorPengajuan) {
    const parts = latest.nomorPengajuan.split('-');
    if (parts.length === 3) {
      const seqNum = parseInt(parts[2], 10);
      if (!isNaN(seqNum)) {
        nextSeq = seqNum + 1;
      }
    }
  }

  const seqPadded = String(nextSeq).padStart(4, '0');
  return `${prefix}${seqPadded}`;
}

export function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

/**
 * Membuat pengajuan dengan nomor unik.
 * Jika dua request berjalan bersamaan dan menghasilkan nomor yang sama,
 * percobaan diulang sehingga tidak berakhir sebagai error 500.
 */
export async function withUniqueNomorPengajuan<T>(
  create: (nomorPengajuan: string) => Promise<T>,
  maxAttempts = 5
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const nomorPengajuan = await generateNomorPengajuan();

    try {
      return await create(nomorPengajuan);
    } catch (error) {
      lastError = error;

      if (!isUniqueConstraintError(error) || attempt === maxAttempts) {
        throw error;
      }
    }
  }

  throw lastError;
}
