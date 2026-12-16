'use client';

import '@fontsource-variable/plus-jakarta-sans';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { Providers } from '@/components/Providers';
import { EDITABLE_PAGES } from '@/lib/page-content';
import {
  ROLE_META,
  canManageKonten,
  canManagePengajuan,
  canManageUsers,
  normalizeAdminRole,
} from '@/lib/roles';

type NavItem = { href: string; label: string; icon?: React.ComponentType<{ className?: string }> };
type NavGroup = {
  label: string;
  items?: NavItem[];
  subgroups?: { label: string; items: NavItem[] }[];
};

function initials(name?: string | null) {
  const parts = String(name || 'Admin')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return (parts[0]?.[0] || 'A').toUpperCase() + (parts[1]?.[0] || '').toUpperCase();
}

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Halaman login dan cetak surat tidak memakai shell sidebar admin.
  if (pathname === '/admin/login' || pathname?.endsWith('/cetak')) {
    return <>{children}</>;
  }

  const role = normalizeAdminRole((session?.user as any)?.role);
  const roleMeta = ROLE_META[role];
  const userName = session?.user?.name || 'Perangkat Desa';

  const groups: NavGroup[] = [
    {
      label: 'Menu Utama',
      items: [
        { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        ...(canManagePengajuan(role)
          ? [
              {
                href: '/admin/pengajuan',
                label: 'Kelola Pengajuan Surat',
                icon: FileText,
              } as NavItem,
            ]
          : []),
        ...(canManageKonten(role)
          ? [
              { href: '/admin/perangkat-desa', label: 'Perangkat Desa', icon: Users } as NavItem,
              { href: '/admin/menu', label: 'Menu Navigasi', icon: Menu } as NavItem,
            ]
          : []),
      ],
    },
  ];

  if (canManageKonten(role)) {
    const pageGroups = Array.from(new Set(EDITABLE_PAGES.map((p) => p.group)));
    const subgroups = pageGroups.map((group) => ({
      label: group,
      items: EDITABLE_PAGES.filter((p) => p.group === group).map((p) => ({
        href: `/admin/halaman/${p.slug}`,
        label: p.label,
      })),
    }));
    // Berita Desa & PPID mengarah ke modul konten yang sesuai
    const withContent = subgroups.flatMap((sg) => {
      if (sg.label === 'Pemerintah Desa') {
        return [
          sg,
          {
            label: 'Berita Desa',
            items: [
              { href: '/admin/konten/berita', label: 'Berita Desa' },
              { href: '/admin/konten/agenda', label: 'Agenda' },
            ],
          },
          {
            label: 'PPID',
            items: [
              { href: '/admin/konten/produk-hukum', label: 'Produk Hukum' },
              { href: '/admin/konten/informasi-publik', label: 'Informasi Publik' },
            ],
          },
        ];
      }
      return [sg];
    });
    groups.push({ label: 'Daftar Halaman', subgroups: withContent });
  }

  if (canManageUsers(role)) {
    groups.push({
      label: 'Administrasi',
      items: [{ href: '/admin/pengguna', label: 'Pengguna & Role', icon: Users }],
    });
  }

  groups.push({
    label: 'Akun',
    items: [{ href: '/admin/pengaturan', label: 'Pengaturan Akun', icon: Settings }],
  });

  return (
    <div className="flex min-h-screen bg-neg-surface-alt font-admin text-neg-ink selection:bg-brand-500 selection:text-white">
      {/* Mobile backdrop */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-neg-primary-midnight/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-neg-ink/10 bg-white transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex h-16 items-center justify-between border-b border-neg-ink/[0.07] px-5">
            <Link href="/admin" className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-100 bg-brand-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/neg/theme/logo-kab-tegal.svg"
                  alt="Lambang Kabupaten Tegal"
                  className="h-7 w-7 object-contain"
                />
              </span>
              <span>
                <span className="block text-base font-bold leading-none tracking-tight text-neg-ink">
                  Wotgalih
                </span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-brand-600">
                  Web Admin Desa
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-neg-ink-muted/70 hover:bg-neg-tint-2 hover:text-neg-ink-secondary lg:hidden"
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-5 p-4">
            {groups.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-neg-ink-muted/70">
                  {group.label}
                </p>
                {group.items?.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname?.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                        isActive
                          ? 'border-r-4 border-brand-600 bg-brand-50 font-semibold text-brand-700 shadow-sm'
                          : 'font-medium text-neg-ink-secondary hover:bg-neg-surface-alt hover:text-neg-ink'
                      }`}
                    >
                      {Icon ? (
                        <Icon
                          className={`h-5 w-5 shrink-0 ${
                            isActive ? 'text-brand-600' : 'text-neg-ink-muted/70'
                          }`}
                        />
                      ) : null}
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                {group.subgroups?.map((sub) => (
                  <div key={sub.label} className="pt-1">
                    <p className="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-neg-ink-muted/70">
                      {sub.label}
                    </p>
                    <div className="space-y-0.5">
                      {sub.items.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center rounded-xl px-3.5 py-2 pl-7 text-xs transition ${
                              isActive
                                ? 'bg-brand-50 font-semibold text-brand-700 shadow-sm'
                                : 'font-medium text-neg-ink-secondary hover:bg-neg-surface-alt hover:text-neg-ink'
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-neg-ink/[0.07] bg-neg-surface-alt/70 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow-xs">
                {initials(userName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-neg-ink">{userName}</p>
                <p className="truncate text-[10px] text-neg-ink-muted">{roleMeta.shortLabel}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="rounded-lg p-2 text-neg-ink-muted/70 transition hover:bg-red-50 hover:text-red-600"
              aria-label="Keluar dari panel"
              title="Keluar / Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neg-ink/10 bg-white px-4 shadow-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-neg-ink-secondary hover:bg-neg-tint-2 focus:outline-none lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neg-ink-muted/70">
                Panel Admin
              </p>
              <p className="text-xs font-semibold text-neg-ink-secondary">Desa Wotgalih</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-neg-ink/10 bg-white px-3 py-1.5 text-xs font-semibold text-neg-ink-secondary transition hover:bg-neg-surface-alt hover:text-brand-700"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lihat Website</span>
            </Link>
            <div className="hidden h-6 w-px bg-neg-tint-2 sm:block" />
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                {initials(userName)}
              </span>
              <div className="hidden md:block">
                <p className="max-w-[150px] truncate text-xs font-semibold leading-tight text-neg-ink">
                  {userName}
                </p>
                <p className="text-[10px] leading-tight text-neg-ink-muted">{roleMeta.label}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>

        <footer className="border-t border-neg-ink/10 bg-white px-6 py-4 text-center text-xs text-neg-ink-muted/70">
          &copy; {new Date().getFullYear()} <strong>Desa Wotgalih</strong> &bull; Panel
          Admin Desa. Hak Cipta Dilindungi.
        </footer>
      </div>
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
