'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AdminButton, AdminInput } from '@/components/admin/ui';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    } catch {
      setError('Terjadi kesalahan koneksi sistem auth.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-center items-center overflow-hidden bg-neg-surface-alt px-4 py-12 font-admin">
      {/* Background grid + glow accents */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(74,171,137,0.12)_1px,transparent_1px)] [background-size:32px_32px]" />
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-brand-600/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center justify-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-100 bg-white shadow-lg shadow-brand-600/15 ring-4 ring-brand-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/neg/theme/logo-kab-tegal.svg"
                alt="Lambang Kabupaten Tegal"
                className="h-8 w-8 object-contain"
              />
            </span>
            <span className="text-left">
              <span className="block text-2xl font-bold leading-none tracking-tight text-neg-ink">
                Wotgalih
              </span>
              <span className="mt-1 block text-xs font-semibold uppercase tracking-wider text-brand-600">
                Web Admin Desa
              </span>
            </span>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-neg-ink">
            Masuk ke Panel Admin
          </h1>
          <p className="mt-1 text-sm text-neg-ink-muted">
            Pemerintah Desa Wotgalih &bull; Kecamatan Jatinegara, Kabupaten Tegal
          </p>
        </div>

        <div className="rounded-2xl border border-neg-ink/10 bg-white/90 p-8 shadow-xl shadow-slate-200/50 backdrop-blur-md sm:p-10">
          {error ? (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-semibold">Gagal masuk</p>
                <p className="mt-0.5 text-xs text-red-600">{error}</p>
              </div>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-5">
            <AdminInput
              id="username"
              name="username"
              label="Username Admin"
              placeholder="Masukkan username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              leftIcon={<User className="h-4 w-4" />}
            />

            <div className="relative">
              <AdminInput
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                label="Kata Sandi"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                leftIcon={<Lock className="h-4 w-4" />}
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-[34px] rounded-lg p-1 text-neg-ink-muted/70 transition hover:text-neg-ink-secondary"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                title="Tampilkan/Sembunyikan Kata Sandi"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <AdminButton
              type="submit"
              size="lg"
              isLoading={loading}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full py-3.5 shadow-lg shadow-brand-600/30 hover:shadow-brand-600/40"
            >
              {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
            </AdminButton>
          </form>

          <div className="mt-6 flex items-center gap-2 border-t border-neg-ink/[0.07] pt-4 text-[11px] text-neg-ink-muted">
            <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Sesi dilindungi. Akses hanya untuk perangkat desa yang terdaftar.
          </div>

          {process.env.NODE_ENV !== 'production' ? (
            <div className="mt-4 rounded-xl border border-neg-ink/10 bg-neg-surface-alt p-3 text-center text-xs text-neg-ink-secondary">
              Akun demo (seed):{' '}
              <span className="font-mono font-semibold text-neg-ink">admin / admin123</span>
            </div>
          ) : null}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-neg-ink-muted transition hover:text-brand-600 hover:underline"
          >
            &larr; Kembali ke halaman utama desa
          </Link>
        </div>
      </div>

      <footer className="relative z-10 mt-8 text-center text-xs text-neg-ink-muted/70">
        &copy; {new Date().getFullYear()} <strong>Desa Wotgalih</strong> &bull; Panel Admin Desa.
        Hak Cipta Dilindungi.
      </footer>
    </div>
  );
}
