import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { rateLimit, resetRateLimit } from '@/lib/rate-limit';
import { normalizeAdminRole } from '@/lib/roles';

const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Perangkat Desa Login',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          throw new Error('Username dan Password wajib diisi');
        }

        const username = credentials.username.trim();
        const loginKey = `login:${username.toLowerCase()}`;
        const limiter = rateLimit(loginKey, LOGIN_LIMIT, LOGIN_WINDOW_MS);

        if (!limiter.success) {
          throw new Error(
            'Terlalu banyak percobaan login. Silakan coba lagi beberapa menit lagi.'
          );
        }

        const admin = await prisma.admin.findUnique({
          where: { username },
        });

        if (!admin) {
          throw new Error('Username atau Password tidak terdaftar');
        }

        const isValid = await bcrypt.compare(credentials.password, admin.passwordHash);

        if (!isValid) {
          throw new Error('Password yang dimasukkan salah');
        }

        // Reset hitungan hanya setelah login berhasil.
        resetRateLimit(loginKey);

        return {
          id: admin.id,
          name: admin.nama,
          email: `${admin.username}@wotgalih.desa.id`,
          username: admin.username,
          role: admin.role,
        };
      },
    }),
    CredentialsProvider({
      id: 'warga',
      name: 'Login Warga',
      credentials: {
        nik: { label: 'NIK', type: 'text' },
        password: { label: 'Kata Sandi', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.nik || !credentials?.password) {
          throw new Error('NIK dan kata sandi wajib diisi');
        }

        const nik = credentials.nik.replace(/\D/g, '');
        const loginKey = `warga-login:${nik}`;
        const limiter = rateLimit(loginKey, LOGIN_LIMIT, LOGIN_WINDOW_MS);

        if (!limiter.success) {
          throw new Error(
            'Terlalu banyak percobaan login. Silakan coba lagi beberapa menit lagi.'
          );
        }

        const warga = await prisma.warga.findUnique({ where: { nik } });

        if (!warga || warga.status !== 'aktif') {
          throw new Error('Akun warga tidak ditemukan atau tidak aktif');
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          warga.passwordHash
        );

        if (!isValid) {
          throw new Error('Kata sandi salah');
        }

        resetRateLimit(loginKey);

        return {
          id: warga.id,
          name: warga.nama,
          email: `${warga.nik}@warga.wotgalih.desa.id`,
          username: warga.nik,
          nik: warga.nik,
          role: 'warga',
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = (user as any).username;
        token.nik = (user as any).nik;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).username = token.username;
        (session.user as any).nik = token.nik;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
  },
  // Di Vercel + integrasi Supabase, NEXTAUTH_SECRET belum tentu ada.
  // Gunakan SUPABASE_JWT_SECRET sebagai fallback agar sesi admin tetap jalan.
  secret:
    process.env.NEXTAUTH_SECRET ||
    process.env.SUPABASE_JWT_SECRET ||
    (process.env.NODE_ENV === 'development'
      ? 'wotgalih-digital-dev-auth-secret-2026'
      : undefined),
};
