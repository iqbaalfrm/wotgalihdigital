import { NextRequest, NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { getAdminSession } from '@/lib/admin-auth';
import { canManageKonten } from '@/lib/roles';

export const dynamic = 'force-dynamic';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  const auth = await getAdminSession();
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 401 });
  }
  if (!canManageKonten(auth.role)) {
    return NextResponse.json(
      { success: false, error: 'Anda tidak memiliki izin mengunggah berkas.' },
      { status: 403 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: 'Berkas gambar tidak ditemukan.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Format berkas harus JPG, PNG, WebP, atau SVG.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Ukuran gambar maksimal 5 MB.' },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase() || '.webp';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.svg'].includes(ext) ? ext : '.webp';
    const filename = `page-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${safeExt}`;

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'pages');
    await mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({
      success: true,
      url: `/uploads/pages/${filename}`,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json(
      { success: false, error: 'Gagal mengunggah gambar.' },
      { status: 500 }
    );
  }
}
