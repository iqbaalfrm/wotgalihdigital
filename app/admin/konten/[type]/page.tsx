'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { confirmAction } from '@/lib/swal';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Pencil, Plus, Save, Search, Trash2, X } from 'lucide-react';
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  EmptyState,
  PageHeader,
} from '@/components/admin/ui';
import {
  CONTENT_TYPES,
  isContentType,
  type ContentTypeConfig,
} from '@/lib/content-config';
import { formatDateId, toDateInput, toDateTimeLocal } from '@/lib/content';

type Values = Record<string, any>;

function initialValues(config: ContentTypeConfig): Values {
  const values: Values = {};
  for (const field of config.fields) {
    values[field.name] = field.options?.[0]?.value ?? '';
    if (config.type === 'berita' && field.name === 'publishedAt') {
      values[field.name] = toDateTimeLocal(new Date());
    }
  }
  return values;
}

function editValues(config: ContentTypeConfig, item: Values): Values {
  const values: Values = {};
  for (const field of config.fields) {
    const raw = item[field.name];
    if (field.type === 'datetime-local') values[field.name] = toDateTimeLocal(raw);
    else if (field.type === 'date') values[field.name] = toDateInput(raw);
    else values[field.name] = raw ?? '';
  }
  return values;
}

export default function AdminContentPage() {
  const params = useParams();
  const type = params.type as string;
  const config = isContentType(type) ? CONTENT_TYPES[type] : null;

  const [data, setData] = useState<Values[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<Values>({});
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const handleImageUpload = async (fieldName: string, file: File | null) => {
    if (!file) return;
    setUploadingField(fieldName);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal mengunggah gambar.');
      }
      setValues((prev) => ({ ...prev, [fieldName]: json.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploadingField(null);
    }
  };
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!config) return;
    setLoading(true);
    setError(null);
    try {
      const search = new URLSearchParams();
      if (query.trim()) search.set('q', query.trim());
      const res = await fetch(`${config.endpoint}?${search.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) setError(json.error || 'Gagal memuat konten.');
      else setData(json.data);
    } catch {
      setError('Terjadi gangguan koneksi.');
    } finally {
      setLoading(false);
    }
  }, [config, query]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    if (!config) return;
    setEditingId(null);
    setValues(initialValues(config));
    setMessage(null);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (item: Values) => {
    if (!config) return;
    setEditingId(item.id);
    setValues(editValues(config, item));
    setMessage(null);
    setError(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setValues({});
  };

  const setValue = (name: string, value: any) => {
    setValues((current) => ({ ...current, [name]: value }));
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!config) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const endpoint = editingId ? `${config.endpoint}/${editingId}` : config.endpoint;
      const res = await fetch(endpoint, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Gagal menyimpan konten.');
        return;
      }
      closeForm();
      setMessage(json.message || 'Konten berhasil disimpan.');
      await load();
    } catch {
      setError('Terjadi gangguan koneksi saat menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!config) return;
    if (!(await confirmAction({ title: 'Hapus Konten?', text: 'Hapus konten ini? Tindakan tidak dapat dibatalkan.', confirmButtonText: 'Ya, Hapus' }))) return;
    try {
      const res = await fetch(`${config.endpoint}/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Gagal menghapus konten.');
        return;
      }
      setMessage('Konten berhasil dihapus.');
      await load();
    } catch {
      setError('Terjadi gangguan koneksi saat menghapus.');
    }
  };

  if (!config) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-12 text-center">
        <p className="font-admin text-xl font-semibold text-neg-ink">
          Tipe konten tidak dikenal.
        </p>
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 rounded-xl border border-neg-ink/10 bg-white px-4 py-2.5 text-xs font-semibold text-neg-ink-secondary hover:bg-neg-surface-alt"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke dashboard
        </Link>
      </div>
    );
  }

  const statusText = (item: Values) => {
    if (config.statusField === 'publishedAt') return item.publishedAt ? 'Terbit' : 'Draft';
    const value = config.statusField ? item[config.statusField] : null;
    return config.statusLabels?.[value] || value || '-';
  };

  const dateText = (item: Values) => {
    const value = config.dateField ? item[config.dateField] : null;
    const withTime = config.dateField === 'mulai' || config.dateField === 'publishedAt';
    return formatDateId(value, withTime);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Konten Publik"
        title={`Kelola ${config.label}`}
        description={config.description}
        actions={
          <AdminButton onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Tambah {config.singular}
          </AdminButton>
        }
      />

      {message ? <AdminAlert type="success">{message}</AdminAlert> : null}
      {error ? <AdminAlert type="error">{error}</AdminAlert> : null}

      <AdminCard className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            load();
          }}
          className="flex flex-1 flex-col gap-2 sm:flex-row"
        >
          <div className="flex-1">
            <AdminInput
              placeholder={`Cari ${config.label.toLowerCase()}...`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              aria-label={`Cari ${config.label}`}
            />
          </div>
          <AdminButton type="submit" variant="outline">
            Cari
          </AdminButton>
        </form>
        <span className="text-xs text-neg-ink-muted">{data.length} data ditampilkan</span>
      </AdminCard>

      <AdminCard className="overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-6">
            <div className="h-12 animate-pulse rounded-xl bg-neg-tint-2" />
            <div className="h-12 animate-pulse rounded-xl bg-neg-tint-2" />
            <div className="h-12 animate-pulse rounded-xl bg-neg-tint-2" />
          </div>
        ) : data.length === 0 ? (
          <EmptyState
            title={`Belum ada ${config.label.toLowerCase()}`}
            description={`Klik tombol "Tambah ${config.singular}" untuk membuat data baru.`}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-neg-ink/[0.07] bg-neg-surface-alt/70 text-[11px] font-bold uppercase tracking-wider text-neg-ink-muted">
                  <th className="px-5 py-3.5 sm:px-6">Judul</th>
                  <th className="px-5 py-3.5 sm:px-6">Status</th>
                  <th className="px-5 py-3.5 sm:px-6">Tanggal</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neg-ink/[0.07] text-xs font-medium text-neg-ink-secondary">
                {data.map((item) => (
                  <tr key={item.id} className="transition hover:bg-neg-surface-alt/70">
                    <td className="max-w-xl px-5 py-4 sm:px-6">
                      <p className="truncate font-semibold text-neg-ink">
                        {item[config.titleField]}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-neg-ink-muted/70">
                        {item.slug ? `/${item.slug}` : item.kategori}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                      <span className="inline-flex items-center rounded-full border border-neg-ink/10 bg-neg-surface-alt px-2.5 py-1 text-[11px] font-semibold text-neg-ink-secondary">
                        {statusText(item)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-neg-ink-muted sm:px-6">
                      {dateText(item)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                      <div className="flex justify-end gap-2">
                        <AdminButton
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(item)}
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        >
                          Edit
                        </AdminButton>
                        <AdminButton
                          variant="danger"
                          size="sm"
                          onClick={() => remove(item.id)}
                          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        >
                          Hapus
                        </AdminButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-neg-primary-midnight/50 p-4 backdrop-blur-[2px]">
          <div className="my-8 w-full max-w-3xl rounded-2xl border border-neg-ink/10 bg-white p-6 shadow-xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-3 border-b border-neg-ink/[0.07] pb-4">
              <div>
                <h2 className="font-admin text-xl font-bold text-neg-ink">
                  {editingId ? 'Edit' : 'Tambah'} {config.singular}
                </h2>
                <p className="mt-0.5 text-xs text-neg-ink-muted">
                  Lengkapi data di bawah, lalu simpan.
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Tutup formulir"
                className="rounded-lg p-1.5 text-neg-ink-muted/70 transition hover:bg-neg-tint-2 hover:text-neg-ink-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={save} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {config.fields.map((field) => {
                  const common = {
                    key: field.name,
                    label: field.label + (field.required ? ' *' : ''),
                  };
                  return (
                    <div key={field.name} className={field.span === 2 ? 'sm:col-span-2' : ''}>
                      {field.name === 'gambarUrl' || field.name === 'fotoUrl' ? (
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-neg-ink">
                            {common.label}
                          </label>
                          {values[field.name] ? (
                            <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={values[field.name]}
                                alt={field.label}
                                className="h-24 w-36 rounded-xl border border-neg-ink/10 object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => setValues((prev) => ({ ...prev, [field.name]: '' }))}
                                className="text-xs font-medium text-red-600 hover:underline"
                              >
                                Hapus Gambar
                              </button>
                            </div>
                          ) : null}
                          <div className="flex items-center gap-3">
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/svg+xml"
                              disabled={uploadingField === field.name}
                              onChange={(e) =>
                                handleImageUpload(field.name, e.target.files?.[0] || null)
                              }
                              className="block w-full text-xs text-neg-ink-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-neg-primary/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-neg-primary hover:file:bg-neg-primary/20"
                            />
                            {uploadingField === field.name ? (
                              <span className="shrink-0 text-xs text-neg-ink-muted">
                                Mengunggah...
                              </span>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-neg-ink-muted">
                            Unggah gambar (JPG, PNG, WebP, SVG; maks 2 MB).
                          </p>
                        </div>
                      ) : field.type === 'textarea' ? (
                        <AdminTextarea
                          id={`field-${field.name}`}
                          name={field.name}
                          rows={field.name === 'konten' ? 10 : 4}
                          required={field.required}
                          placeholder={field.placeholder}
                          value={values[field.name] || ''}
                          onChange={(event) => setValue(field.name, event.target.value)}
                          label={common.label}
                        />
                      ) : field.type === 'select' ? (
                        <AdminSelect
                          id={`field-${field.name}`}
                          name={field.name}
                          required={field.required}
                          value={values[field.name] || ''}
                          onChange={(event) => setValue(field.name, event.target.value)}
                          label={common.label}
                        >
                          {field.options?.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </AdminSelect>
                      ) : (
                        <AdminInput
                          id={`field-${field.name}`}
                          name={field.name}
                          type={field.type}
                          required={field.required}
                          placeholder={field.placeholder}
                          value={values[field.name] || ''}
                          onChange={(event) => setValue(field.name, event.target.value)}
                          label={common.label}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col justify-end gap-2 border-t border-neg-ink/[0.07] pt-4 sm:flex-row">
                <AdminButton type="button" variant="outline" onClick={closeForm}>
                  Batal
                </AdminButton>
                <AdminButton
                  type="submit"
                  isLoading={saving}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  Simpan {config.singular}
                </AdminButton>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
