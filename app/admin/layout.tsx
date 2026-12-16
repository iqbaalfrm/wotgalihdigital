'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  Anchor,
  LayoutDashboard,
  FileText,
  LogOut,
  User,
  Globe,
  Settings,
  Newspaper,
  CalendarDays,
  Scale,
  FolderOpen,
  Users,
} from 'lucide-react';
import { Providers } from '@/components/Providers';
import {
  ROLE_META,
  canManageKonten,
  canManagePengajuan,
  canManageUsers,
  normalizeAdminRole,
} from '@/lib/roles';

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();

  // Halaman login dan cetak surat tidak memakai shell sidebar admin.
  if (pathname === '/admin/login' || pathname?.endsWith('/cetak')) {
    return <>{children}</>;
  }

  const role = normalizeAdminRole((session?.user as any)?.role);
  const roleLabel = ROLE_META[role].label;

  const adminNav = [
    { href: '/admin', label: 'Ringkasan Dashboard', icon: LayoutDashboard },
    ...(canManagePengajuan(role)
      ? [{ href: '/admin/pengajuan', label: 'Kelola Pengajuan Surat', icon: FileText }]
      : []),
    ...(canManageKonten(role)
      ? [
          { href: '/admin/konten/berita', label: 'Berita', icon: Newspaper },
          { href: '/admin/konten/agenda', label: 'Agenda', icon: CalendarDays },
          { href: '/admin/konten/produk-hukum', label: 'Produk Hukum', icon: Scale },
          {
            href: '/admin/konten/informasi-publik',
            label: 'Informasi Publik',
            icon: FolderOpen,
          },
        ]
      : []),
    ...(canManageUsers(role)
      ? [{ href: '/admin/pengguna', label: 'Pengguna & Role', icon: Users }]
      : []),
    { href: '/admin/pengaturan', label: 'Pengaturan Akun', icon: Settings },
  ];


  return (
    <div className="min-h-screen bg-sand-light flex flex-col md:flex-row font-sans">
      {/* Sidebar Admin */}
      <aside className="flex w-full shrink-0 flex-col justify-between overflow-y-auto border-r border-ocean-mid/30 bg-ocean-dark text-sand md:w-64">
        <div className="p-6 space-y-8">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-ochre-bright/15 border border-ochre-bright/40 flex items-center justify-center text-ochre-bright">
              <Anchor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-base text-sand tracking-tight">
                ADMIN WOTGALIH
              </h2>
              <p className="text-[10px] text-sand-dark/70 font-mono">Panel Perangkat Desa</p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1.5">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-ocean-mid text-white shadow-sm'
                      : 'text-sand-dark/80 hover:text-white hover:bg-ocean-mid/40'
                  }`}
                >
                  <Icon className="w-4 h-4 text-ochre-bright" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Info & Actions */}
        <div className="p-6 border-t border-ocean-mid/20 space-y-4">
          <div className="flex items-center gap-3 bg-ocean-mid/30 p-3 rounded-xl border border-ocean-mid/40">
            <div className="w-8 h-8 rounded-full bg-ochre-bright/15 text-ochre-bright flex items-center justify-center font-bold text-xs">
              <User className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-sand truncate">{session?.user?.name || 'Perangkat Desa'}</p>
              <p className="text-[10px] text-ochre-bright font-mono truncate">{roleLabel}</p>
            </div>
          </div>

          <div className="space-y-1 pt-1">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-sand-dark/80 hover:text-white hover:bg-ocean-mid/30 transition-colors"
            >
              <Globe className="w-4 h-4 text-ochre-bright" />
              <span>Lihat Web Publik</span>
            </Link>

            <button
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs text-coral hover:bg-coral-soft transition-colors font-semibold"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar (Logout)</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </Providers>
  );
}
