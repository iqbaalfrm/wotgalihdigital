'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { RefreshCw, ShieldCheck, Trash2, UserPlus, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ROLE_META, ROLE_OPTIONS, type AdminRole } from '@/lib/roles';

type AdminUser = {
  id: string;
  nama: string;
  username: string;
  role: AdminRole;
  createdAt: string;
};

type Draft = { nama: string; role: AdminRole; password: string };

export default function AdminPenggunaPage() {
  const { data: session } = useSession();
  const currentUserId = (session?.user as any)?.id;

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const [form, setForm] = useState({ nama: '', username: '', role: 'operator' as AdminRole, password: '' });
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
        setMessage({ type: 'error', text: [json.error || 'Gagal menambah pengguna.', details].filter(Boolean).join(' ') });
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
    if (!window.confirm(`Hapus pengguna "${user.nama}" (${user.username})?`)) return;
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
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-ocean-mid/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ocean-mid">
            Administrator
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-ocean-dark sm:text-3xl">
            Pengguna &amp; Role
          </h1>
          <p className="mt-1 text-xs text-ocean-mid sm:text-sm">
            Kelola akun perangkat desa dan tentukan hak aksesnya.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadUsers}
          leftIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />}
        >
          Refresh
        </Button>
      </header>

      {message && (
        <div
          className={`rounded-xl border p-4 text-xs font-semibold ${
            message.type === 'success'
              ? 'border-sea-green/30 bg-sea-light text-sea-green'
              : 'border-coral/30 bg-coral-soft text-coral'
          }`}
        >
          {message.text}
        </div>
      )}

      <section className="grid gap-4 rounded-xl border border-ocean-mid/15 bg-white p-5 sm:grid-cols-3">
        {ROLE_OPTIONS.map((r) => (
          <div key={r.value} className="rounded-xl border border-ocean-mid/10 bg-sand-light/50 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-ocean-dark">
              <ShieldCheck className="h-4 w-4 text-ochre" />
              {r.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ocean-mid">{r.description}</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-ocean-mid/15 bg-white p-6">
        <h2 className="font-serif text-lg font-bold text-ocean-dark">Tambah Pengguna Baru</h2>
        <form onSubmit={handleCreate} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Nama Lengkap"
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            placeholder="Contoh: Siti Aminah"
            required
          />
          <Input
            label="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            placeholder="contoh: operator1"
            required
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-ocean-dark">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as AdminRole })}
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Minimal 6 karakter"
            required
          />
          <div className="sm:col-span-2 lg:col-span-4">
            <Button
              type="submit"
              variant="primary"
              isLoading={creating}
              leftIcon={<UserPlus className="h-4 w-4" />}
            >
              Tambah Pengguna
            </Button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-xl border border-ocean-mid/15 bg-white">
        <div className="border-b border-ocean-mid/10 px-5 py-4">
          <h2 className="font-serif text-lg font-bold text-ocean-dark">Daftar Pengguna Admin</h2>
        </div>
        {loading ? (
          <p className="p-8 text-center text-sm text-ocean-mid">Memuat pengguna...</p>
        ) : users.length === 0 ? (
          <p className="p-8 text-center text-sm text-ocean-mid">Belum ada pengguna.</p>
        ) : (
          <div className="divide-y divide-ocean-mid/10">
            {users.map((u) => {
              const draft = drafts[u.id] ?? { nama: u.nama, role: u.role, password: '' };
              return (
                <div key={u.id} className="grid gap-3 p-5 lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-2">
                    <p className="text-[11px] text-ocean-mid">Username</p>
                    <p className="font-mono text-sm font-bold text-ocean-dark">{u.username}</p>
                    {u.id === currentUserId && (
                      <span className="mt-1 inline-block rounded-full bg-sea-light px-2 py-0.5 text-[10px] font-semibold text-sea-green">
                        Akun Anda
                      </span>
                    )}
                  </div>
                  <div className="lg:col-span-3">
                    <Input
                      label="Nama"
                      value={draft.nama}
                      onChange={(e) =>
                        setDrafts({ ...drafts, [u.id]: { ...draft, nama: e.target.value } })
                      }
                    />
                  </div>
                  <div className="space-y-1.5 lg:col-span-3">
                    <label className="block text-sm font-semibold text-ocean-dark">Role</label>
                    <select
                      value={draft.role}
                      onChange={(e) =>
                        setDrafts({ ...drafts, [u.id]: { ...draft, role: e.target.value as AdminRole } })
                      }
                      className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="lg:col-span-2">
                    <Input
                      label="Reset Password (opsional)"
                      type="password"
                      placeholder="Kosongkan jika tetap"
                      value={draft.password}
                      onChange={(e) =>
                        setDrafts({ ...drafts, [u.id]: { ...draft, password: e.target.value } })
                      }
                    />
                  </div>
                  <div className="flex gap-2 lg:col-span-2 lg:justify-end">
                    <Button
                      size="sm"
                      variant="primary"
                      isLoading={savingId === u.id}
                      onClick={() => handleUpdate(u)}
                      leftIcon={<Save className="h-3.5 w-3.5" />}
                    >
                      Simpan
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(u)}
                      disabled={u.id === currentUserId}
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                    >
                      Hapus
                    </Button>
                  </div>
                  <div className="lg:col-span-12">
                    <p className="text-[11px] text-ocean-mid">
                      {ROLE_META[u.role]?.description ?? ROLE_META[normalizeRoleSafe(u.role)].description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function normalizeRoleSafe(role: string): AdminRole {
  return role === 'super_admin' || role === 'operator' || role === 'editor'
    ? role
    : 'operator';
}
