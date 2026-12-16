import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';

export const dynamic = 'force-dynamic';

export default async function InformasiPublikDetailByIdPage({
  params,
}: {
  params: { id: string };
}) {
  const item = await safeQuery(
    prisma.informasiPublik.findUnique({ where: { id: params.id } }),
    null,
    'informasi-publik-detail-id'
  );
  if (!item) notFound();
  redirect(`/informasi-publik/${item.slug}`);
}
