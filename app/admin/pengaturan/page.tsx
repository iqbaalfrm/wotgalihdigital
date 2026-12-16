'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { KeyRound, ShieldCheck, UserRound } from 'lucide-react';
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminInput,
  PageHeader,
} from '@/components/admin/ui';
import { ROLE_META, normalizeAdminRole } from '@/lib/roles';

type Message = { type: 'success' | 'error'; text: string } | null;

export default function AdminPengaturanPage() {
  const { data: session } = useSession();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const username = (session?.user as any)?.username as string | undefined;
  const role = normalizeAdminRole((session?.user as any)?.role);
  const roleMeta = ROLE_META[role];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal memperbarui password.' });
        return;
      }
      setMessage({ type: 'success', text: json.message || 'Password berhasil diperbarui.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi. Silakan coba lagi.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Akun"
        title="Pengaturan Akun"
        description="Kelola informasi akun dan keamanan password perangkat desa yang sedang digunakan."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <AdminCard className="h-fit p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-base font-bold text-white shadow-sm">
              {String(session?.user?.name || 'P')
                .split(' ')
                .slice(0, 2)
                .map((x) => x[0])
                .join('')
                .toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-neg-ink">
                {session?.user?.name || 'Perangkat Desa'}
              </p>
              <p className="truncate font-mono text-xs text-neg-ink-muted">
                {username ? `@${username}` : '-'}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-neg-ink/[0.07] pt-4 text-xs">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neg-ink-muted/70">
                Role
              </p>
              <p className="mt-1 font-semibold text-brand-700">{roleMeta.label}</p>
              <p className="mt-0.5 leading-relaxed text-neg-ink-muted">{roleMeta.description}</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-neg-surface-alt p-3 text-neg-ink-secondary">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Sesi login aktif dan dilindungi.</span>
            </div>
          </div>
        </AdminCard>

        <AdminCard className="p-5 sm:p-6 lg:col-span-2">
          <div className="flex items-start gap-3 border-b border-neg-ink/[0.07] pb-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-admin text-base font-bold text-neg-ink">Ganti Password</h2>
              <p className="mt-0.5 text-xs text-neg-ink-muted">
                Gunakan minimal 8 karakter dengan kombinasi huruf, angka, dan simbol.
              </p>
            </div>
          </div>

          {message ? (
            <AdminAlert type={message.type} className="mt-4">
              {message.text}
            </AdminAlert>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <AdminInput
              label="Password Saat Ini"
              name="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              leftIcon={<KeyRound className="h-4 w-4" />}
              required
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminInput
                label="Password Baru"
                name="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                hint="Minimal 8 karakter."
                required
              />
              <AdminInput
                label="Konfirmasi Password Baru"
                name="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="flex flex-col justify-between gap-3 border-t border-neg-ink/[0.07] pt-4 sm:flex-row sm:items-center">
              <p className="flex items-center gap-1.5 text-[11px] text-neg-ink-muted/70">
                <UserRound className="h-3.5 w-3.5" />
                Password disimpan sebagai hash bcrypt.
              </p>
              <AdminButton
                type="submit"
                isLoading={loading}
                leftIcon={<ShieldCheck className="h-4 w-4" />}
                className="shrink-0"
              >
                Simpan Password Baru
              </AdminButton>
            </div>
          </form>
        </AdminCard>
      </div>
    </div>
  );
}
