import type { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
  agendaSchema,
  beritaSchema,
  informasiPublikSchema,
  produkHukumSchema,
} from '@/lib/validations';
import type { ContentType } from '@/lib/content-config';
import { emptyToNull, parseDate, slugify } from '@/lib/content';

const modelMap: Record<ContentType, any> = {
  berita: prisma.berita,
  agenda: prisma.agenda,
  'produk-hukum': prisma.produkHukum,
  'informasi-publik': prisma.informasiPublik,
};

const schemaMap: Record<ContentType, z.ZodTypeAny> = {
  berita: beritaSchema,
  agenda: agendaSchema,
  'produk-hukum': produkHukumSchema,
  'informasi-publik': informasiPublikSchema,
};

const orderByMap: Record<ContentType, any> = {
  berita: { createdAt: 'desc' },
  agenda: { mulai: 'desc' },
  'produk-hukum': { tahun: 'desc' },
  'informasi-publik': { createdAt: 'desc' },
};

export function getContentModel(type: ContentType): any {
  return modelMap[type];
}

export function getContentSchema(type: ContentType): z.ZodTypeAny {
  return schemaMap[type];
}

export function getContentOrderBy(type: ContentType): any {
  return orderByMap[type];
}

export function hasSlug(type: ContentType): boolean {
  return type !== 'agenda';
}

export async function ensureUniqueSlug(
  type: ContentType,
  base: string,
  excludeId?: string
): Promise<string> {
  const model = getContentModel(type);
  const root = slugify(base) || 'konten';
  let candidate = root;
  let counter = 2;

  while (
    await model.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    })
  ) {
    candidate = `${root}-${counter}`;
    counter += 1;
  }

  return candidate;
}

export function prepareContentData(
  type: ContentType,
  data: Record<string, any>
): Record<string, any> {
  if (type === 'berita') {
    return {
      judul: data.judul,
      ringkasan: data.ringkasan,
      konten: data.konten,
      kategori: data.kategori,
      penulis: data.penulis,
      gambarUrl: emptyToNull(data.gambarUrl),
      status: data.status,
      publishedAt:
        parseDate(data.publishedAt) ||
        (data.status === 'published' ? new Date() : null),
    };
  }

  if (type === 'agenda') {
    return {
      judul: data.judul,
      deskripsi: data.deskripsi,
      kategori: data.kategori,
      lokasi: emptyToNull(data.lokasi),
      mulai: parseDate(data.mulai) || new Date(),
      selesai: parseDate(data.selesai),
      status: data.status,
    };
  }

  if (type === 'produk-hukum') {
    return {
      judul: data.judul,
      jenis: data.jenis,
      nomor: data.nomor,
      tahun: Number(data.tahun),
      status: data.status,
      tanggalDitetapkan: parseDate(data.tanggalDitetapkan),
      ringkasan: emptyToNull(data.ringkasan),
      fileUrl: emptyToNull(data.fileUrl),
    };
  }

  return {
    judul: data.judul,
    kategori: data.kategori,
    ringkasan: data.ringkasan,
    konten: data.konten,
    fileUrl: emptyToNull(data.fileUrl),
    publishedAt: parseDate(data.publishedAt) || new Date(),
  };
}
