'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Anchor, Lock, User, LogIn, AlertCircle, ShieldCheck } from 'lucide-react';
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
        setError(res.error || 'Username atau password salah');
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
    <div className="min-h-screen bg-ocean-dark flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C98A3B_1px,transparent_1px)] [background-size:20px_20px]" />

      <div className="w-full max-w-md relative z-10 space-y-8">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-ochre/20 border border-ochre/40 flex items-center justify-center text-ochre mx-auto shadow-lg shadow-ochre/20">
            <Anchor className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sand tracking-tight">
              PANEL PERANGKAT DESA
            </h1>
            <p className="text-xs text-sand-dark/80 font-mono mt-1">
              Desa Wotgalih • Kec. Jatinegara • Kab. Tegal
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white/95 backdrop-blur-md p-8 rounded-3xl border border-ocean-mid/30 shadow-2xl space-y-6">
          <div className="space-y-1 pb-4 border-b border-ocean-mid/10 text-center">
            <h2 className="font-serif text-lg font-bold text-ocean-dark flex items-center justify-center gap-2">
              <ShieldCheck className="w-5 h-5 text-ochre" /> Masuk Akun Pengelola
            </h2>
            <p className="text-xs text-ocean-mid/70">
              Gunakan kredensial resmi perangkat desa yang terdaftar
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-coral-soft border border-coral/30 text-coral text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Username Admin"
              placeholder="Masukkan username (contoh: admin)..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              leftIcon={<User className="w-4 h-4" />}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Masukkan password..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              leftIcon={<Lock className="w-4 h-4" />}
            />

            <Button
              type="submit"
              size="lg"
              variant="primary"
              isLoading={loading}
              leftIcon={<LogIn className="w-5 h-5" />}
              className="w-full shadow-lg shadow-ochre/20 mt-2"
            >
              Masuk ke Dashboard
            </Button>
          </form>

          {/* Seed Testing Hint */}
          <div className="pt-4 border-t border-ocean-mid/10 text-center space-y-1">
            <p className="text-[11px] text-ocean-mid/70 font-medium">Akun Pengujian Demo (Seed):</p>
            <p className="font-mono text-xs text-ocean-dark bg-sand p-2 rounded-xl border border-ochre/30">
              Username: <strong className="text-ochre">admin</strong> | Password: <strong className="text-ochre">admin123</strong>
            </p>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center">
          <a
            href="/"
            className="text-xs text-sand-dark/70 hover:text-ochre transition-colors underline"
          >
            ← Kembali ke Halaman Utama Desa
          </a>
        </div>
      </div>
    </div>
  );
}
