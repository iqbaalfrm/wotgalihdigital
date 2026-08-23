import { prisma } from '@/lib/prisma';

export async function generateNomorPengajuan(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const prefix = `WGL-${currentYear}-`;

  // Cari pengajuan terakhir untuk tahun ini
  const latest = await prisma.pengajuan.findFirst({
    where: {
      nomorPengajuan: {
        startsWith: prefix,
      },
    },
    orderBy: {
      createdAt: 'desc',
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
