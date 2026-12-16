'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { AlertCircle, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type Message = { type: 'success' | 'error'; text: string } | null;

export default function AdminPengaturanPage() {
  const { data: session } = useSession();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<Message>(null);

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
        setMessage({
          type: 'error',
          text: json.error || 'Gagal memperbarui password.',
        });
        return;
      }

      setMessage({
        type: 'success',
        text: json.message || 'Password berhasil diperbarui.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setMessage({
        type: 'error',
        text: 'Terjadi gangguan koneksi. Silakan coba lagi.',
      });
    } finally {
      setLoading(false);
    }
  };

  const username = (session?.user as any)?.username;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-ocean-dark sm:text-3xl">
          Pengaturan Akun
        </h1>
        <p className="text-xs text-ocean-mid sm:text-sm">
          Kelola keamanan akun perangkat desa yang sedang digunakan.
        </p>
      </div>

      <div className="space-y-6 rounded-xl border border-ocean-mid/15 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-3 border-b border-ocean-mid/10 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sand text-ochre">
            <KeyRound className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-ocean-dark">
              Ganti Password
            </h2>
            <p className="text-xs text-ocean-mid">
              {session?.user?.name || 'Perangkat Desa'}
              {username ? ` • @${username}` : ''}
            </p>
          </div>
        </div>

        {message && (
          <div
            className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-medium ${
              message.type === 'success'
                ? 'border-sea-green/30 bg-sea-light text-sea-green'
                : 'border-coral/30 bg-coral-soft text-coral'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Password Saat Ini"
            name="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            leftIcon={<KeyRound className="h-4 w-4" />}
            required
          />
          <Input
            label="Password Baru"
            name="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            helperText="Minimal 8 karakter. Gunakan kombinasi huruf, angka, dan simbol."
            required
          />
          <Input
            label="Konfirmasi Password Baru"
            name="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />

          <div className="flex flex-col gap-3 border-t border-ocean-mid/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-ocean-mid">
              Password disimpan dalam bentuk hash bcrypt. Tidak ada password yang
              ditampilkan kembali.
            </p>
            <Button
              type="submit"
              size="md"
              variant="primary"
              isLoading={loading}
              leftIcon={<ShieldCheck className="h-4 w-4" />}
              className="shrink-0"
            >
              Simpan Password Baru
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
