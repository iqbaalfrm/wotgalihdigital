import { NextResponse } from 'next/server';
import data2026 from '@/public/neg/api/statistik-keuangan-2026.json';
import data2025 from '@/public/neg/api/statistik-keuangan-2025.json';
import data2024 from '@/public/neg/api/statistik-keuangan-2024.json';

const BY_YEAR: Record<string, unknown> = {
  '2026': data2026,
  '2025': data2025,
  '2024': data2024,
};

export function GET(request: Request) {
  const tahun = new URL(request.url).searchParams.get('tahun') || '2026';
  const data = BY_YEAR[tahun];
  if (!data) {
    return NextResponse.json(
      { status: 'error', message: `Data tahun ${tahun} tidak tersedia.` },
      { status: 404 }
    );
  }
  return NextResponse.json(data);
}
