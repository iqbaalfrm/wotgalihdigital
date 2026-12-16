import { NextResponse } from 'next/server';
import { MAIN_NAV } from '@/components/neg/nav-data';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageKonten } from '@/lib/roles';
import { MAIN_MENU_SETTING_KEY } from '@/lib/page-content';
import { prisma } from '@/lib/prisma';
import { isValidMenu, sanitizeMenu } from '@/lib/menu-validation';

export const dynamic = 'force-dynamic';

async function guard() {
  const auth = await getAdminSession();
  if (!auth) {
    return { error: NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 401 }) };
  }
  if (!canManageKonten(auth.role)) {
    return {
      error: NextResponse.json(
        { success: false, error: 'Menu hanya dapat dikelola Administrator atau Editor Konten.' },
        { status: 403 }
      ),
    };
  }
  return { auth };
}

export async function GET() {
  const { error } = await guard();
  if (error) return error;

  const setting = await prisma.siteSetting.findUnique({
    where: { key: MAIN_MENU_SETTING_KEY },
  });
  let items = MAIN_NAV;
  let isCustom = false;
  if (setting?.value) {
    try {
      const parsed = JSON.parse(setting.value);
      if (isValidMenu(parsed)) {
        items = parsed;
        isCustom = true;
      }
    } catch {
      /* ignore */
    }
  }
  return NextResponse.json({
    success: true,
    items,
    isCustom,
    defaultItems: MAIN_NAV,
  });
}

export async function PUT(req: Request) {
  const { error, auth } = await guard();
  if (error) return error;

  try {
    const body = await req.json();
    if (!isValidMenu(body.items)) {
      return NextResponse.json(
        { success: false, error: 'Struktur menu tidak valid. Minimal satu item dengan label.' },
        { status: 400 }
      );
    }
    const items = sanitizeMenu(body.items);
    await prisma.siteSetting.upsert({
      where: { key: MAIN_MENU_SETTING_KEY },
      update: { value: JSON.stringify(items) },
      create: { key: MAIN_MENU_SETTING_KEY, value: JSON.stringify(items) },
    });
    return NextResponse.json({
      success: true,
      message: 'Menu landing page berhasil disimpan.',
      items,
      updatedBy: auth?.nama,
    });
  } catch (err) {
    console.error('Error saving menu:', err);
    return NextResponse.json({ success: false, error: 'Gagal menyimpan menu.' }, { status: 500 });
  }
}
