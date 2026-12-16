import { NextResponse } from 'next/server';
import agendaFallback from '@/public/neg/api/agenda.json';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';

export const dynamic = 'force-dynamic';

function formatWib(d: Date | null): string {
  if (!d) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '00';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
}

export async function GET() {
  const rows = await safeQuery(
    prisma.agenda.findMany({
      orderBy: { mulai: 'desc' },
    }),
    [],
    'agenda-api'
  );

  if (rows.length === 0) {
    return NextResponse.json(agendaFallback);
  }

  const data = rows.map((r) => ({
    agenda_id: r.id,
    agenda_judul: r.judul,
    agenda_deskripsi: r.deskripsi,
    agenda_kategori_id: r.kategori,
    kat_agenda_title: r.kategori,
    agenda_tanggal_mulai: formatWib(r.mulai),
    agenda_tanggal_selesai: formatWib(r.selesai),
    agenda_lokasi: r.lokasi || '',
    agenda_penanggung_jawab: 'Pemerintah Desa Wotgalih',
    agenda_lampiran: '',
    agenda_is_public: '1',
    agenda_is_annual: 0,
    agenda_created_at: formatWib(r.createdAt),
    agenda_updated_at: formatWib(r.updatedAt),
  }));

  return NextResponse.json({
    status: 'success',
    data,
    dates: data.map((d) => d.agenda_tanggal_mulai.slice(0, 10)).filter(Boolean),
    annual: [],
    annual_years: {},
  });
}
