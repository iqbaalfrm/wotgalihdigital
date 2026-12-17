import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const ALLOWED_YEARS = new Set(['2024', '2025', '2026']);

export function GET(request: Request) {
  const tahun = new URL(request.url).searchParams.get('tahun') || '2026';
  if (!ALLOWED_YEARS.has(tahun)) {
    return NextResponse.json(
      { status: 'error', message: `Data tahun ${tahun} tidak tersedia.` },
      { status: 404 }
    );
  }

  const filePath = path.join(process.cwd(), 'public', 'neg', 'api', `statistik-keuangan-${tahun}.json`);
  if (!existsSync(filePath)) {
    return NextResponse.json(
      { status: 'error', message: `Data tahun ${tahun} tidak tersedia.` },
      { status: 404 }
    );
  }

  const raw = readFileSync(filePath, 'utf8');
  return NextResponse.json(JSON.parse(raw));
}
