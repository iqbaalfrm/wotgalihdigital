import { NextResponse } from 'next/server';
import agendaData from '@/public/neg/api/agenda.json';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json(agendaData);
}
