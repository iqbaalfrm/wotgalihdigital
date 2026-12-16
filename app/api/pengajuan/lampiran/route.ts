import { NextResponse } from 'next/server';
import {
  ensureBucketExists,
  getBucketName,
  getStorageClient,
  isStorageConfigured,
} from '@/lib/supabase-storage';
import { getClientIp, rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limiter = rateLimit(`upload-lampiran:${ip}`, 10, 10 * 60 * 1000);

    if (!limiter.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Terlalu banyak unggahan dari perangkat ini. Silakan coba lagi beberapa menit lagi.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limiter.retryAfterSeconds) },
        }
      );
    }

    if (!isStorageConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Fitur unggah lampiran belum dikonfigurasi. Hubungi perangkat desa atau unggah berkas langsung di kantor desa.',
        },
        { status: 503 }
      );
    }

    const formData = await req.formData();
    const files = formData
      .getAll('files')
      .filter((item): item is File => item instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Tidak ada berkas yang diunggah.' },
        { status: 400 }
      );
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { success: false, error: `Maksimal ${MAX_FILES} berkas per pengajuan.` },
        { status: 400 }
      );
    }

    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Format berkas harus JPG, PNG, WEBP, atau PDF.',
          },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            error: `Ukuran setiap berkas maksimal 5 MB (${file.name}).`,
          },
          { status: 400 }
        );
      }
    }

    await ensureBucketExists();
    const supabase = getStorageClient();
    const bucket = getBucketName();
    const now = new Date();
    const folder = `pengajuan/${now.getFullYear()}/${String(
      now.getMonth() + 1
    ).padStart(2, '0')}`;
    const paths: string[] = [];

    for (const file of files) {
      const safeName =
        file.name
          .replace(/[^A-Za-z0-9._-]/g, '_')
          .replace(/_{2,}/g, '_')
          .slice(-80) || 'lampiran';
      const path = `${folder}/${crypto.randomUUID()}-${safeName}`;

      const { error } = await supabase.storage
        .from(bucket)
        .upload(path, await file.arrayBuffer(), {
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        // Bersihkan berkas yang sudah terlanjur diunggah pada request ini.
        if (paths.length > 0) {
          await supabase.storage.from(bucket).remove(paths);
        }
        console.error('Supabase upload error:', error);
        return NextResponse.json(
          {
            success: false,
            error: 'Gagal mengunggah lampiran. Silakan coba lagi.',
          },
          { status: 500 }
        );
      }

      paths.push(path);
    }

    return NextResponse.json({
      success: true,
      message: `${paths.length} lampiran berhasil diunggah.`,
      paths,
    });
  } catch (error) {
    console.error('Error uploading lampiran:', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan saat mengunggah lampiran.' },
      { status: 500 }
    );
  }
}
