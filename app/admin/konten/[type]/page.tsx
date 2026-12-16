'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  CONTENT_TYPES,
  isContentType,
  type ContentTypeConfig,
} from '@/lib/content-config';
import {
  formatDateId,
  toDateInput,
  toDateTimeLocal,
} from '@/lib/content';

type Values = Record<string, any>;

function initialValues(config: ContentTypeConfig): Values {
  const values: Values = {};
  for (const field of config.fields) {
    values[field.name] = field.options?.[0]?.value ?? '';
  }
  return values;
}

function editValues(config: ContentTypeConfig, item: Values): Values {
  const values: Values = {};
  for (const field of config.fields) {
    const raw = item[field.name];
    if (field.type === 'datetime-local') {
      values[field.name] = toDateTimeLocal(raw);
    } else if (field.type === 'date') {
      values[field.name] = toDateInput(raw);
    } else {
      values[field.name] = raw ?? '';
    }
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

      if (!res.ok || !json.success) {
        setError(json.error || 'Gagal memuat konten.');
      } else {
        setData(json.data);
      }
    } catch (err) {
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
    setShowForm(true);
  };

  const openEdit = (item: Values) => {
    if (!config) return;
    setEditingId(item.id);
    setValues(editValues(config, item));
    setMessage(null);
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

    try {
      const endpoint = editingId
        ? `${config.endpoint}/${editingId}`
        : config.endpoint;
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
    } catch (err) {
      setError('Terjadi gangguan koneksi saat menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!config) return;
    if (!window.confirm('Hapus konten ini? Tindakan tidak dapat dibatalkan.')) {
      return;
    }

    try {
      const res = await fetch(`${config.endpoint}/${id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Gagal menghapus konten.');
        return;
      }
      setMessage('Konten berhasil dihapus.');
      await load();
    } catch (err) {
      setError('Terjadi gangguan koneksi saat menghapus.');
    }
  };

  if (!config) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-12 text-center">
        <p className="font-serif text-xl font-semibold text-ocean-dark">
          Tipe konten tidak dikenal.
        </p>
        <Link href="/admin">
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Kembali ke dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const statusText = (item: Values) => {
    if (config.statusField === 'publishedAt') {
      return item.publishedAt ? 'Terbit' : 'Draft';
    }
    const value = config.statusField ? item[config.statusField] : null;
    return config.statusLabels?.[value] || value || '-';
  };

  const dateText = (item: Values) => {
    const value = config.dateField ? item[config.dateField] : null;
    const withTime =
      config.dateField === 'mulai' || config.dateField === 'publishedAt';
    return formatDateId(value, withTime);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-ocean-mid/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ocean-mid">
            Konten Publik
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-ocean-dark sm:text-3xl">
            Kelola {config.label}
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-ocean-mid sm:text-sm">
            {config.description}
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah {config.singular}
        </Button>
      </header>

      {message && (
        <div className="rounded-lg border border-sea-green/30 bg-sea-light p-3 text-xs font-medium text-sea-green">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-coral/30 bg-coral-soft p-3 text-xs font-medium text-coral">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-ocean-mid/15 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            load();
          }}
          className="flex flex-1 gap-2"
        >
          <div className="flex-1">
            <Input
              placeholder={`Cari ${config.label.toLowerCase()}...`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              aria-label={`Cari ${config.label}`}
            />
          </div>
          <Button type="submit" variant="outline">
            Cari
          </Button>
        </form>
        <span className="text-xs text-ocean-mid">
          {data.length} data ditampilkan
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-ocean-mid/15 bg-white">
        {loading ? (
          <div className="p-6">
            <div className="h-32 animate-pulse rounded-lg bg-sand" />
          </div>
        ) : data.length === 0 ? (
          <p className="p-10 text-center text-sm text-ocean-mid">
            Belum ada {config.label.toLowerCase()}.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-ocean-mid/10 bg-sand-light/60 font-mono text-[10px] uppercase tracking-wider text-ocean-mid">
                <tr>
                  <th className="px-4 py-3">Judul</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-mid/10">
                {data.map((item) => (
                  <tr key={item.id} className="hover:bg-sand-light/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ocean-dark">
                        {item[config.titleField]}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-ocean-mid">
                        {item.slug ? `/${item.slug}` : item.kategori}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-ocean-mid/20 bg-sand px-2 py-0.5 text-[10px] font-semibold text-ocean-dark">
                        {statusText(item)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-ocean-mid">
                      {dateText(item)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(item)}
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => remove(item.id)}
                          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        >
                          Hapus
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ocean-dark/50 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-3xl rounded-xl border border-ocean-mid/20 bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-start justify-between gap-3 border-b border-ocean-mid/10 pb-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-ocean-dark">
                  {editingId ? 'Edit' : 'Tambah'} {config.singular}
                </h2>
                <p className="text-xs text-ocean-mid">
                  Lengkapi data di bawah, lalu simpan.
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Tutup formulir"
                className="rounded-md p-1.5 text-ocean-mid hover:bg-sand"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={save} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {config.fields.map((field) => (
                  <div
                    key={field.name}
                    className={field.span === 2 ? 'sm:col-span-2' : ''}
                  >
                    {field.type === 'textarea' ? (
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`field-${field.name}`}
                          className="block text-sm font-medium text-foreground"
                        >
                          {field.label}{' '}
                          {field.required && (
                            <span className="text-destructive">*</span>
                          )}
                        </label>
                        <textarea
                          id={`field-${field.name}`}
                          rows={field.name === 'konten' ? 10 : 4}
                          required={field.required}
                          value={values[field.name] || ''}
                          onChange={(event) =>
                            setValue(field.name, event.target.value)
                          }
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        />
                      </div>
                    ) : field.type === 'select' ? (
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`field-${field.name}`}
                          className="block text-sm font-medium text-foreground"
                        >
                          {field.label}{' '}
                          {field.required && (
                            <span className="text-destructive">*</span>
                          )}
                        </label>
                        <select
                          id={`field-${field.name}`}
                          required={field.required}
                          value={values[field.name] || ''}
                          onChange={(event) =>
                            setValue(field.name, event.target.value)
                          }
                          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          {field.options?.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <Input
                        label={field.label}
                        name={field.name}
                        type={field.type}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={values[field.name] || ''}
                        onChange={(event) =>
                          setValue(field.name, event.target.value)
                        }
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 border-t border-ocean-mid/10 pt-4 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={closeForm}>
                  Batal
                </Button>
                <Button
                  type="submit"
                  isLoading={saving}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  Simpan {config.singular}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

