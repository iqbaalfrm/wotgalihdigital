import { NextResponse } from 'next/server';
import { MAIN_NAV } from '@/components/neg/nav-data';
import { MAIN_MENU_SETTING_KEY } from '@/lib/page-content';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';
import { isValidMenu } from '@/lib/menu-validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const setting = await safeQuery(
    prisma.siteSetting.findUnique({ where: { key: MAIN_MENU_SETTING_KEY } }),
    null,
    'public-menu'
  );
  let items = MAIN_NAV;
  if (setting?.value) {
    try {
      const parsed = JSON.parse(setting.value);
      if (isValidMenu(parsed)) items = parsed;
    } catch {
      /* fallback ke menu bawaan */
    }
  }
  return NextResponse.json({ success: true, items }, { headers: { 'Cache-Control': 'no-store' } });
}
