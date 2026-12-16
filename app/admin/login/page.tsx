'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Anchor,
  Lock,
  User,
  LogIn,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        username,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(
          res.error === 'CredentialsSignin'
            ? 'Username atau password salah, atau terlalu banyak percobaan. Coba lagi beberapa menit lagi.'
            : 'Gagal masuk. Silakan coba lagi.'
        );
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch (err) {
      setError('Terjadi kesalahan koneksi sistem auth.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-sand-light lg:grid-cols-2">
      <aside className="relative flex flex-col justify-between overflow-hidden bg-ocean-dark p-8 text-sand sm:p-12 lg:p-16">
        <div className="absolute inset-0 bg-wave-pattern opacity-15" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-ochre-bright/40 bg-ochre-bright/15 text-ochre-bright">
              <Anchor className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <div>
              <p className="font-serif text-lg font-semibold text-sand">
                Desa Wotgalih
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ochre-bright">
                Panel Perangkat Desa
              </p>
            </div>
          </div>
        </div>

        <div className="relative max-w-md py-12">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ochre-bright">
            Sistem Persuratan Digital
          </p>
          <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-sand sm:text-5xl">
            Kelola permohonan warga dengan tenang.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-sand-dark/80">
            Verifikasi berkas, perbarui status, dan cetak surat dari satu panel
            yang sederhana.
          </p>
          <ul className="mt-8 space-y-3 text-xs text-sand-dark/80">
            {[
              'Verifikasi berkas dan riwayat status',
              'Cetak surat siap tanda tangan',
              'Kelola akun dan keamanan panel',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-ochre-bright"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative font-mono text-[10px] text-sand-dark/60">
          Kec. Jatinegara · Kab. Tegal · Jawa Tengah
        </p>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ocean-mid">
              Akses Terbatas
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ocean-dark">
              Masuk ke panel
            </h2>
            <p className="mt-2 text-sm text-ocean-mid">
              Gunakan kredensial resmi perangkat desa yang terdaftar.
            </p>
          </div>

          <div className="rounded-xl border border-ocean-mid/15 bg-white p-6 sm:p-8">
            {error && (
              <div className="mb-5 flex items-start gap-2 rounded-lg border border-coral/30 bg-coral-soft p-3 text-xs font-medium text-coral">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Username Admin"
                name="username"
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                leftIcon={<User className="h-4 w-4" />}
              />

              <Input
                label="Password"
                name="password"
                type="password"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                leftIcon={<Lock className="h-4 w-4" />}
              />

              <Button
                type="submit"
                size="lg"
                variant="primary"
                isLoading={loading}
                leftIcon={<LogIn className="h-4 w-4" />}
                className="w-full"
              >
                Masuk ke Dashboard
              </Button>
            </form>

            <div className="mt-5 flex items-center gap-2 border-t border-ocean-mid/10 pt-4 text-[11px] text-ocean-mid">
              <ShieldCheck className="h-3.5 w-3.5 text-ochre" aria-hidden="true" />
              Sesi dilindungi dan dibatasi untuk perangkat desa.
            </div>

            {process.env.NODE_ENV !== 'production' && (
              <div className="mt-4 rounded-lg border border-ochre/30 bg-sand p-3 text-center">
                <p className="text-[10px] font-medium text-ocean-mid">
                  Akun demo (seed):
                </p>
                <p className="mt-1 font-mono text-xs text-ocean-dark">
                  admin / admin123
                </p>
              </div>
            )}
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1 text-xs text-ocean-mid transition-colors hover:text-ochre"
          >
            ← Kembali ke halaman utama desa
          </Link>
        </div>
      </main>
    </div>
  );
}
