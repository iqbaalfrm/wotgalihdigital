'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  RefreshCw,
  RotateCcw,
  Save,
} from 'lucide-react';
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  PageHeader,
} from '@/components/admin/ui';

type PageListItem = {
  slug: string;
  label: string;
  group: string;
  description: string;
  judul: string;
  hasOverride: boolean;
  status: string;
  updatedAt: string | null;
  updatedBy: string | null;
  available: boolean;
};

type PageFieldDef = {
  key: string;
  label: string;
  type: 'text' | 'textarea';
  help?: string;
  placeholder?: string;
};

type PageDetail = {
  slug: string;
  label: string;
  group: string;
  description: string;
  judul: string;
  deskripsi: string;
  konten: string;
  fields: Record<string, string>;
  fieldDefs: PageFieldDef[];
  status: 'published' | 'draft';
  isOverride: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
};

export function HalamanEditor({ initialSlug = "" }: { initialSlug?: string }) {
  const [pages, setPages] = useState<PageListItem[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string>(initialSlug);
  const [detail, setDetail] = useState<PageDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [form, setForm] = useState({
    judul: '',
    deskripsi: '',
    konten: '',
    status: 'published' as 'published' | 'draft',
  });
  const [fields, setFields] = useState<Record<string, string>>({});
  const [fieldDefs, setFieldDefs] = useState<PageFieldDef[]>([]);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadList = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await fetch('/api/admin/pages');
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal memuat daftar halaman.' });
        return;
      }
      setPages(json.data);
      setSelectedSlug((prev) => prev || (json.data.find((p: PageListItem) => p.available)?.slug ?? ''));
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setListLoading(false);
    }
  }, []);

  const loadDetail = useCallback(async (slug: string) => {
    if (!slug) return;
    setDetailLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pages/${encodeURIComponent(slug)}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal memuat halaman.' });
        return;
      }
      const d: PageDetail = json.data;
      setDetail(d);
      setForm({
        judul: d.judul,
        deskripsi: d.deskripsi,
        konten: d.konten,
        status: d.status,
      });
      setFields(d.fields || {});
      setFieldDefs(d.fieldDefs || []);
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    if (selectedSlug) loadDetail(selectedSlug);
  }, [selectedSlug, loadDetail]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlug) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pages/${encodeURIComponent(selectedSlug)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, fields }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const details = json.details
          ? Object.values(json.details as Record<string, string[]>).flat().join(' ')
          : '';
        setMessage({
          type: 'error',
          text: [json.error || 'Gagal menyimpan halaman.', details].filter(Boolean).join(' '),
        });
        return;
      }
      setMessage({ type: 'success', text: json.message || 'Halaman berhasil disimpan.' });
      await Promise.all([loadList(), loadDetail(selectedSlug)]);
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setSaving(false);
    }
  };

  const resetDefault = async () => {
    if (!selectedSlug) return;
    if (!window.confirm('Kembalikan halaman ini ke konten bawaan? Perubahan tersimpan akan dihapus.')) {
      return;
    }
    setResetting(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pages/${encodeURIComponent(selectedSlug)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal mengembalikan halaman.' });
        return;
      }
      setMessage({ type: 'success', text: json.message || 'Halaman dikembalikan ke bawaan.' });
      await Promise.all([loadList(), loadDetail(selectedSlug)]);
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setResetting(false);
    }
  };

  const groups = Array.from(new Set(pages.map((p) => p.group)));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Konten Website"
        title="Halaman Website"
        description="Edit isi halaman-halaman pada menu landing page: Visi & Misi, Wilayah Desa, Peta Spasial, Struktur Organisasi, Statistik APBDesa, dan Infografis Penduduk."
        actions={
          <AdminButton
            variant="outline"
            onClick={() => {
              loadList();
              if (selectedSlug) loadDetail(selectedSlug);
            }}
            leftIcon={<RefreshCw className={`h-4 w-4 ${listLoading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </AdminButton>
        }
      />

      {message ? <AdminAlert type={message.type}>{message.text}</AdminAlert> : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <AdminCard className="h-fit overflow-hidden lg:col-span-1">
          <div className="border-b border-neg-ink/[0.07] px-4 py-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-neg-ink-secondary">
              Daftar Halaman
            </p>
          </div>
          {listLoading ? (
            <div className="space-y-2 p-4">
              <div className="h-10 animate-pulse rounded-xl bg-neg-tint-2" />
              <div className="h-10 animate-pulse rounded-xl bg-neg-tint-2" />
            </div>
          ) : (
            <div className="space-y-4 p-3">
              {groups.map((group) => (
                <div key={group}>
                  <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-neg-ink-muted">
                    {group}
                  </p>
                  <div className="space-y-1">
                    {pages
                      .filter((p) => p.group === group)
                      .map((p) => {
                        const active = p.slug === selectedSlug;
                        return (
                          <Link
                            key={p.slug}
                            href={`/admin/halaman/${p.slug}`}
                            prefetch={false}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                              active
                                ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-100'
                                : 'text-neg-ink-secondary hover:bg-neg-surface-alt'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <FileText
                                className={`h-4 w-4 shrink-0 ${
                                  active ? 'text-brand-600' : 'text-neg-ink-muted/70'
                                }`}
                              />
                              {p.label}
                            </span>
                            {p.hasOverride ? (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  p.status === 'published'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {p.status === 'published' ? 'Edit' : 'Draft'}
                              </span>
                            ) : (
                              <span className="rounded-full bg-neg-tint-2 px-2 py-0.5 text-[10px] font-semibold text-neg-ink-muted">
                                Bawaan
                              </span>
                            )}
                          </Link>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard className="p-5 sm:p-6 lg:col-span-3">
          {detailLoading || !detail ? (
            <div className="space-y-4">
              <div className="h-8 w-48 animate-pulse rounded-lg bg-neg-tint-2" />
              <div className="h-12 animate-pulse rounded-xl bg-neg-tint-2" />
              <div className="h-48 animate-pulse rounded-xl bg-neg-tint-2" />
            </div>
          ) : (
            <form onSubmit={save} className="space-y-5">
              <div className="flex flex-col justify-between gap-3 border-b border-neg-ink/[0.07] pb-4 sm:flex-row sm:items-start">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                    {detail.group}
                  </p>
                  <h2 className="mt-0.5 font-admin text-lg font-bold text-neg-ink">
                    {detail.label}
                  </h2>
                  <p className="mt-0.5 text-xs text-neg-ink-muted">{detail.description}</p>
                </div>
                <Link
                  href={`/${detail.slug}`}
                  target="_blank"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-neg-ink/10 bg-white px-3 py-1.5 text-xs font-semibold text-neg-ink-secondary transition hover:bg-neg-surface-alt hover:text-brand-700"
                >
                  Buka Halaman
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <AdminInput
                    label="Judul Halaman"
                    value={form.judul}
                    onChange={(e) => setForm({ ...form, judul: e.target.value })}
                    required
                  />
                </div>
                <AdminSelect
                  label="Status"
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as 'published' | 'draft' })
                  }
                >
                  <option value="published">Terbit (tampil di website)</option>
                  <option value="draft">Draft (tetap pakai konten bawaan)</option>
                </AdminSelect>
              </div>

              <AdminTextarea
                label="Deskripsi SEO"
                rows={2}
                value={form.deskripsi}
                onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                placeholder="Deskripsi singkat halaman untuk metadata pencarian"
              />

              {fieldDefs.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-neg-ink/[0.07] pb-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-neg-ink-secondary">
                      Isi Konten Halaman
                    </p>
                    <span className="text-[11px] text-neg-ink-muted">
                      Perubahan langsung tampil di halaman publik setelah disimpan
                    </span>
                  </div>
                  {fieldDefs.map((field) =>
                    field.type === 'textarea' ? (
                      <AdminTextarea
                        key={field.key}
                        label={field.label}
                        rows={3}
                        placeholder={field.placeholder}
                        hint={field.help}
                        value={fields[field.key] || ''}
                        onChange={(e) =>
                          setFields((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                      />
                    ) : (
                      <AdminInput
                        key={field.key}
                        label={field.label}
                        placeholder={field.placeholder}
                        hint={field.help}
                        value={fields[field.key] || ''}
                        onChange={(e) =>
                          setFields((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                      />
                    )
                  )}
                </div>
              ) : (
                <AdminTextarea
                  label="Konten Halaman (HTML)"
                  rows={12}
                  value={form.konten}
                  onChange={(e) => setForm({ ...form, konten: e.target.value })}
                />
              )}

              {detail.updatedAt ? (
                <p className="text-[11px] text-neg-ink-muted">
                  Terakhir diubah:{' '}
                  {new Date(detail.updatedAt).toLocaleString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {detail.updatedBy ? ` oleh ${detail.updatedBy}` : ''}
                </p>
              ) : null}

              <div className="flex flex-col justify-between gap-3 border-t border-neg-ink/[0.07] pt-4 sm:flex-row sm:items-center">
                <AdminButton
                  type="button"
                  variant="outline"
                  onClick={resetDefault}
                  isLoading={resetting}
                  disabled={!detail.isOverride}
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                >
                  Kembalikan ke Bawaan
                </AdminButton>
                <AdminButton
                  type="submit"
                  isLoading={saving}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  Simpan Halaman
                </AdminButton>
              </div>
            </form>
          )}
        </AdminCard>
      </div>
    </div>
  );
}
