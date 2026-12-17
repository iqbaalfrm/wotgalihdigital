'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { confirmAction } from '@/lib/swal';
import { Pencil, Plus, RefreshCw, Save, Trash2, UserRound, X } from 'lucide-react';
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminInput,
  AdminSelect,
  EmptyState,
  PageHeader,
} from '@/components/admin/ui';

type Perangkat = {
  id: string;
  nama: string;
  nik: string | null;
  jabatan: string;
  fotoUrl: string | null;
  urutan: number;
  aktif: boolean;
};

type FormState = {
  nama: string;
  nik: string;
  jabatan: string;
  fotoUrl: string;
  urutan: string;
  aktif: boolean;
};

const EMPTY_FORM: FormState = {
  nama: '',
  nik: '',
  jabatan: '',
  fotoUrl: '',
  urutan: '0',
  aktif: true,
};

export default function AdminPerangkatDesaPage() {
  const [data, setData] = useState<Perangkat[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingFoto, setUploadingFoto] = useState(false);

  const handleFotoUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingFoto(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal mengunggah foto.');
      }
      setForm((prev) => ({ ...prev, fotoUrl: json.url }));
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengunggah foto.',
      });
    } finally {
      setUploadingFoto(false);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/perangkat');
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal memuat perangkat desa.' });
        return;
      }
      setData(json.data);
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, urutan: String(data.length + 1) });
    setMessage(null);
    setShowForm(true);
  };

  const openEdit = (p: Perangkat) => {
    setEditingId(p.id);
    setForm({
      nama: p.nama,
      nik: p.nik || '',
      jabatan: p.jabatan,
      fotoUrl: p.fotoUrl || '',
      urutan: String(p.urutan),
      aktif: p.aktif,
    });
    setMessage(null);
    setShowForm(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const payload = {
        nama: form.nama,
        nik: form.nik,
        jabatan: form.jabatan,
        fotoUrl: form.fotoUrl,
        urutan: Number(form.urutan) || 0,
        aktif: form.aktif,
      };
      const res = await fetch(
        editingId ? `/api/admin/perangkat/${editingId}` : '/api/admin/perangkat',
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        const details = json.details
          ? Object.values(json.details as Record<string, string[]>).flat().join(' ')
          : '';
        setMessage({
          type: 'error',
          text: [json.error || 'Gagal menyimpan perangkat desa.', details]
            .filter(Boolean)
            .join(' '),
        });
        return;
      }
      setShowForm(false);
      setMessage({ type: 'success', text: json.message || 'Data berhasil disimpan.' });
      await load();
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: Perangkat) => {
    if (!(await confirmAction({ title: 'Hapus Perangkat?', text: `Hapus "${p.nama}" (${p.jabatan}) dari daftar perangkat desa?`, confirmButtonText: 'Ya, Hapus' }))) return;
    try {
      const res = await fetch(`/api/admin/perangkat/${p.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal menghapus perangkat desa.' });
        return;
      }
      setMessage({ type: 'success', text: json.message || 'Perangkat desa berhasil dihapus.' });
      await load();
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Data Desa"
        title="Perangkat Desa"
        description="Kelola nama, NIK, jabatan, foto, dan urutan perangkat Desa Wotgalih. Perubahan tampil di bagian Aparatur Desa pada landing page."
        actions={
          <>
            <AdminButton
              variant="outline"
              onClick={load}
              leftIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />}
            >
              Refresh
            </AdminButton>
            <AdminButton onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Tambah Perangkat
            </AdminButton>
          </>
        }
      />

      {message ? <AdminAlert type={message.type}>{message.text}</AdminAlert> : null}

      <AdminCard className="overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-6">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-neg-tint-2" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <EmptyState
            icon={<UserRound className="h-5 w-5" />}
            title="Belum ada perangkat desa"
            description='Klik "Tambah Perangkat" untuk menambahkan data aparatur desa.'
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-neg-ink/[0.07] bg-neg-surface-alt/70 text-[11px] font-bold uppercase tracking-wider text-neg-ink-muted">
                  <th className="px-5 py-3.5 sm:px-6">Perangkat</th>
                  <th className="px-5 py-3.5 sm:px-6">NIK</th>
                  <th className="px-5 py-3.5 sm:px-6">Jabatan</th>
                  <th className="px-5 py-3.5 sm:px-6">Urutan</th>
                  <th className="px-5 py-3.5 sm:px-6">Status</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neg-ink/[0.07] text-xs font-medium">
                {data.map((p, index) => (
                  <tr key={p.id} className="transition hover:bg-neg-surface-alt/70">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.fotoUrl || `/neg/theme/avatar/aparatur-${(index % 8) + 1}.svg`}
                          alt={p.nama}
                          className="h-10 w-10 rounded-full border border-neg-ink/10 bg-neg-tint-2 object-cover"
                        />
                        <span className="font-semibold text-neg-ink">{p.nama}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-neg-ink-muted sm:px-6">
                      {p.nik || '-'}
                    </td>
                    <td className="px-5 py-4 text-neg-ink sm:px-6">{p.jabatan}</td>
                    <td className="px-5 py-4 font-mono text-neg-ink-muted sm:px-6">{p.urutan}</td>
                    <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                          p.aktif
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'bg-neg-surface-alt text-neg-ink-muted border-neg-ink/10'
                        }`}
                      >
                        {p.aktif ? 'Tampil' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                      <div className="flex justify-end gap-2">
                        <AdminButton
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(p)}
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        >
                          Edit
                        </AdminButton>
                        <AdminButton
                          variant="danger"
                          size="sm"
                          onClick={() => remove(p)}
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
          <div className="my-8 w-full max-w-xl rounded-2xl border border-neg-ink/10 bg-white p-6 shadow-xl sm:p-8">
            <div className="mb-5 flex items-start justify-between gap-3 border-b border-neg-ink/[0.07] pb-4">
              <div>
                <h2 className="font-admin text-lg font-bold text-neg-ink">
                  {editingId ? 'Edit' : 'Tambah'} Perangkat Desa
                </h2>
                <p className="mt-0.5 text-xs text-neg-ink-muted">
                  Data tampil di bagian Aparatur Desa pada halaman utama.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Tutup formulir"
                className="rounded-lg p-1.5 text-neg-ink-muted transition hover:bg-neg-surface-alt hover:text-neg-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={save} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <AdminInput
                  label="Nama Lengkap"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Contoh: WARJI"
                  required
                />
                <AdminInput
                  label="NIK"
                  value={form.nik}
                  onChange={(e) => setForm({ ...form, nik: e.target.value })}
                  placeholder="16 digit NIK"
                />
                <AdminInput
                  label="Jabatan"
                  value={form.jabatan}
                  onChange={(e) => setForm({ ...form, jabatan: e.target.value })}
                  placeholder="Contoh: Kepala Desa"
                  required
                />
                <AdminInput
                  label="Urutan Tampil"
                  type="number"
                  value={form.urutan}
                  onChange={(e) => setForm({ ...form, urutan: e.target.value })}
                  min={0}
                />
                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-semibold text-neg-ink">
                    Foto Perangkat Desa
                  </label>
                  {form.fotoUrl ? (
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.fotoUrl}
                        alt={form.nama || 'Foto perangkat'}
                        className="h-16 w-16 rounded-full border border-neg-ink/10 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, fotoUrl: '' }))}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Hapus Foto
                      </button>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      disabled={uploadingFoto}
                      onChange={(e) => handleFotoUpload(e.target.files?.[0] || null)}
                      className="block w-full text-xs text-neg-ink-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-neg-primary/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-neg-primary hover:file:bg-neg-primary/20"
                    />
                    {uploadingFoto ? (
                      <span className="shrink-0 text-xs text-neg-ink-muted">Mengunggah...</span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-neg-ink-muted">
                    Unggah foto (JPG, PNG, WebP, SVG; maks 5 MB). Kosongkan untuk memakai avatar bawaan.
                  </p>
                </div>
                <AdminSelect
                  label="Status Tampil"
                  value={form.aktif ? '1' : '0'}
                  onChange={(e) => setForm({ ...form, aktif: e.target.value === '1' })}
                >
                  <option value="1">Tampil di landing page</option>
                  <option value="0">Nonaktif</option>
                </AdminSelect>
              </div>

              <div className="flex justify-end gap-2 border-t border-neg-ink/[0.07] pt-4">
                <AdminButton
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Batal
                </AdminButton>
                <AdminButton
                  type="submit"
                  isLoading={saving}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  Simpan Perangkat Desa
                </AdminButton>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
