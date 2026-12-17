'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { confirmAction } from '@/lib/swal';
import { useSession } from 'next-auth/react';
import { RefreshCw, Save, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminInput,
  AdminSelect,
  EmptyState,
  PageHeader,
} from '@/components/admin/ui';
import { ROLE_META, ROLE_OPTIONS, type AdminRole } from '@/lib/roles';

type AdminUser = {
  id: string;
  nama: string;
  username: string;
  role: AdminRole;
  createdAt: string;
};

type Draft = { nama: string; role: AdminRole; password: string };

const ROLE_TONE: Record<AdminRole, string> = {
  super_admin: 'bg-neg-tint text-neg-primary-dark',
  operator: 'bg-teal-50 text-teal-600',
  editor: 'bg-emerald-50 text-emerald-600',
};

function normalizeRoleSafe(role: string): AdminRole {
  return role === 'super_admin' || role === 'operator' || role === 'editor'
    ? role
    : 'operator';
}

export default function AdminPenggunaPage() {
  const { data: session } = useSession();
  const currentUserId = (session?.user as any)?.id;

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [savingId, setSavingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    nama: '',
    username: '',
    role: 'operator' as AdminRole,
    password: '',
  });
  const [creating, setCreating] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal memuat pengguna.' });
        return;
      }
      const list: AdminUser[] = json.data;
      setUsers(list);
      const nextDrafts: Record<string, Draft> = {};
      for (const u of list) nextDrafts[u.id] = { nama: u.nama, role: u.role, password: '' };
      setDrafts(nextDrafts);
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setCreating(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const details = json.details
          ? Object.values(json.details as Record<string, string[]>).flat().join(' ')
          : '';
        setMessage({
          type: 'error',
          text: [json.error || 'Gagal menambah pengguna.', details].filter(Boolean).join(' '),
        });
        return;
      }
      setMessage({ type: 'success', text: json.message });
      setForm({ nama: '', username: '', role: 'operator', password: '' });
      await loadUsers();
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (user: AdminUser) => {
    const draft = drafts[user.id];
    if (!draft) return;
    setMessage(null);
    setSavingId(user.id);
    try {
      const payload: Record<string, string> = { nama: draft.nama, role: draft.role };
      if (draft.password.trim()) payload.password = draft.password.trim();
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal memperbarui pengguna.' });
        return;
      }
      setMessage({ type: 'success', text: json.message });
      await loadUsers();
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (user: AdminUser) => {
    if (!(await confirmAction({ title: 'Hapus Pengguna?', text: `Hapus pengguna "${user.nama}" (${user.username})?`, confirmButtonText: 'Ya, Hapus' }))) return;
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal menghapus pengguna.' });
        return;
      }
      setMessage({ type: 'success', text: json.message });
      await loadUsers();
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administrasi"
        title="Pengguna & Role"
        description="Kelola akun perangkat desa dan tentukan hak akses masing-masing."
        actions={
          <AdminButton
            variant="outline"
            onClick={loadUsers}
            leftIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </AdminButton>
        }
      />

      {message ? <AdminAlert type={message.type}>{message.text}</AdminAlert> : null}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {ROLE_OPTIONS.map((r) => (
          <AdminCard key={r.value} className="p-5">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  ROLE_TONE[r.value as AdminRole]
                }`}
              >
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-neg-ink">{r.label}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neg-ink-muted/70">
                  Role {r.value}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-neg-ink-muted">{r.description}</p>
          </AdminCard>
        ))}
      </section>

      <AdminCard className="p-5 sm:p-6">
        <h2 className="font-admin text-base font-bold text-neg-ink">Tambah Pengguna Baru</h2>
        <p className="mt-0.5 text-xs text-neg-ink-muted">
          Akun baru bisa digunakan langsung untuk login di panel admin.
        </p>
        <form onSubmit={handleCreate} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminInput
            label="Nama Lengkap"
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            placeholder="Contoh: Siti Aminah"
            required
          />
          <AdminInput
            label="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            placeholder="contoh: operator1"
            required
          />
          <AdminSelect
            label="Role"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value as AdminRole })}
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </AdminSelect>
          <AdminInput
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Minimal 6 karakter"
            required
          />
          <div className="sm:col-span-2 lg:col-span-4">
            <AdminButton
              type="submit"
              isLoading={creating}
              leftIcon={<UserPlus className="h-4 w-4" />}
            >
              Tambah Pengguna
            </AdminButton>
          </div>
        </form>
      </AdminCard>

      <AdminCard className="overflow-hidden">
        <div className="border-b border-neg-ink/[0.07] px-5 py-4 sm:px-6">
          <h2 className="font-admin text-base font-bold text-neg-ink">Daftar Pengguna Admin</h2>
          <p className="text-xs text-neg-ink-muted">
            {users.length} akun terdaftar di panel admin.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            <div className="h-16 animate-pulse rounded-xl bg-neg-tint-2" />
            <div className="h-16 animate-pulse rounded-xl bg-neg-tint-2" />
          </div>
        ) : users.length === 0 ? (
          <EmptyState title="Belum ada pengguna" />
        ) : (
          <div className="divide-y divide-neg-ink/[0.07]">
            {users.map((u) => {
              const draft = drafts[u.id] ?? { nama: u.nama, role: u.role, password: '' };
              const tone = ROLE_TONE[normalizeRoleSafe(u.role)];
              return (
                <div key={u.id} className="p-5 sm:p-6">
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${tone}`}
                        >
                          {String(u.nama || u.username)
                            .split(' ')
                            .slice(0, 2)
                            .map((x) => x[0])
                            .join('')
                            .toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-mono text-xs font-bold text-neg-ink">
                            {u.username}
                          </p>
                          {u.id === currentUserId ? (
                            <span className="mt-0.5 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              Akun Anda
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className="lg:col-span-3">
                      <AdminInput
                        label="Nama"
                        value={draft.nama}
                        onChange={(e) =>
                          setDrafts({ ...drafts, [u.id]: { ...draft, nama: e.target.value } })
                        }
                      />
                    </div>
                    <div className="lg:col-span-3">
                      <AdminSelect
                        label="Role"
                        value={draft.role}
                        onChange={(e) =>
                          setDrafts({
                            ...drafts,
                            [u.id]: { ...draft, role: e.target.value as AdminRole },
                          })
                        }
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </AdminSelect>
                    </div>
                    <div className="lg:col-span-2">
                      <AdminInput
                        label="Reset Password"
                        type="password"
                        placeholder="Opsional"
                        value={draft.password}
                        onChange={(e) =>
                          setDrafts({ ...drafts, [u.id]: { ...draft, password: e.target.value } })
                        }
                      />
                    </div>
                    <div className="flex gap-2 lg:col-span-2 lg:justify-end">
                      <AdminButton
                        size="sm"
                        isLoading={savingId === u.id}
                        onClick={() => handleUpdate(u)}
                        leftIcon={<Save className="h-3.5 w-3.5" />}
                      >
                        Simpan
                      </AdminButton>
                      <AdminButton
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(u)}
                        disabled={u.id === currentUserId}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      >
                        Hapus
                      </AdminButton>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] text-neg-ink-muted/70 lg:pl-[47px]">
                    {ROLE_META[normalizeRoleSafe(u.role)]?.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </AdminCard>
    </div>
  );
}
