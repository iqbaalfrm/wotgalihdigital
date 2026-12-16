import { describe, expect, it } from 'vitest';
import {
  buildPengajuanWhere,
  getPengajuanPagination,
} from '@/lib/pengajuan-query';

describe('getPengajuanPagination', () => {
  it('memakai default page 1, size 20, terbaru', () => {
    const result = getPengajuanPagination(new URLSearchParams());
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(20);
    expect(result.sortKey).toBe('createdAt_desc');
    expect(result.orderBy).toEqual({ createdAt: 'desc' });
  });

  it('membatasi pageSize maksimal 100', () => {
    const result = getPengajuanPagination(
      new URLSearchParams('page=2&pageSize=500')
    );
    expect(result.page).toBe(2);
    expect(result.pageSize).toBe(100);
  });

  it('mengabaikan page tidak valid', () => {
    const result = getPengajuanPagination(new URLSearchParams('page=-5'));
    expect(result.page).toBe(1);
  });

  it('mendukung sorting nama', () => {
    const result = getPengajuanPagination(
      new URLSearchParams('sort=nama_asc')
    );
    expect(result.orderBy).toEqual({ nama: 'asc' });
  });
});

describe('buildPengajuanWhere', () => {
  it('mengabaikan filter all', () => {
    const where = buildPengajuanWhere(
      new URLSearchParams('status=all&jenis=all')
    );
    expect(where).toEqual({});
  });

  it('menerapkan filter status, jenis, dan pencarian insensitive', () => {
    const where = buildPengajuanWhere(
      new URLSearchParams('status=diproses&jenis=domisili&search=Budi')
    );
    expect(where.status).toBe('diproses');
    expect(where.jenisSurat).toBe('domisili');
    expect(where.OR).toHaveLength(3);
    expect(where.OR[0].nama.mode).toBe('insensitive');
  });
});
