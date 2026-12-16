'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Anchor,
  Menu,
  X,
  FileText,
  Search,
  UserCheck,
  Home,
  Info,
  ChevronDown,
  type LucideIcon,
} from 'lucide-react';
import { SearchCommand } from '@/components/search/SearchCommand';

type NavItem = {
  href?: string;
  label: string;
  icon: LucideIcon;
  children?: { href: string; label: string }[];
};

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navLinks: NavItem[] = [
    { href: '/', label: 'Beranda', icon: Home },
    { href: '/profil', label: 'Profil Desa', icon: Info },
    {
      label: 'Informasi',
      icon: FileText,
      children: [
        { href: '/berita', label: 'Berita' },
        { href: '/agenda', label: 'Agenda' },
        { href: '/produk-hukum', label: 'Produk Hukum' },
        { href: '/informasi-publik', label: 'Informasi Publik' },
      ],
    },
    { href: '/layanan-surat/katalog', label: 'Layanan', icon: FileText },
    { href: '/cek-status', label: 'Cek Status', icon: Search },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-ocean-mid/20 bg-ocean-dark/95 text-white backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-lg bg-ochre-bright/15 border border-ochre-bright/40 flex items-center justify-center text-ochre-bright group-hover:scale-105 transition-transform">
              <Anchor className="w-6 h-6" />
            </div>
            <div>
              <span className="font-serif text-xl font-bold tracking-tight text-sand">
                DESA WOTGALIH
              </span>
              <p className="text-[11px] text-sand-dark/80 font-sans tracking-wide uppercase">
                Kec. Jatinegara • Kab. Tegal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const hasChildren = Boolean(link.children?.length);
              const isActive = link.children
                ? link.children.some((child) =>
                    pathname?.startsWith(child.href)
                  )
                : pathname === link.href;

              if (hasChildren && link.children) {
                return (
                  <div key={link.label} className="group relative">
                    <button
                      type="button"
                      aria-haspopup="true"
                      className={`flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'border-ochre text-white'
                          : 'border-transparent text-sand/90 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 text-ochre-bright" />
                      {link.label}
                      <ChevronDown
                        className="h-3.5 w-3.5 text-sand-dark/70"
                        aria-hidden="true"
                      />
                    </button>
                    <div className="invisible absolute left-0 top-full z-50 w-56 rounded-xl border border-ocean-mid/20 bg-white p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                      {link.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`block rounded-md px-3 py-2 text-sm transition-colors ${
                            pathname?.startsWith(child.href)
                              ? 'bg-sand font-semibold text-ocean-dark'
                              : 'text-ocean-mid hover:bg-sand-light hover:text-ocean-dark'
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={link.href || link.label}
                  href={link.href || '/'}
                  className={`flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-ochre text-white'
                      : 'border-transparent text-sand/90 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 text-ochre-bright" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <SearchCommand />

          {/* CTA & Admin Button */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/admin/login"
              className="flex items-center gap-2 rounded-lg border border-ochre-bright/40 px-4 py-2 text-xs font-semibold tracking-wide text-ochre-bright transition-colors duration-200 hover:bg-ochre hover:text-white"
            >
              <UserCheck className="w-4 h-4" />
              Panel Perangkat Desa
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl text-sand hover:text-white hover:bg-ocean-mid/40 focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden bg-ocean-dark border-b border-ocean-mid/30 px-4 pt-2 pb-6 space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = link.children
              ? link.children.some((child) =>
                  pathname?.startsWith(child.href)
                )
              : pathname === link.href;

            if (link.children) {
              return (
                <div key={link.label} className="space-y-1">
                  <div className="flex items-center gap-3 px-4 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-sand-dark/60">
                    <Icon className="h-4 w-4 text-ochre-bright" />
                    {link.label}
                  </div>
                  {link.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-4 py-2.5 pl-11 text-sm transition-colors ${
                        pathname?.startsWith(child.href)
                          ? 'bg-ocean-mid font-semibold text-white'
                          : 'text-sand/90 hover:bg-ocean-mid/40'
                      }`}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              );
            }

            return (
              <Link
                key={link.href || link.label}
                href={link.href || '/'}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-ocean-mid font-semibold text-white'
                    : 'text-sand/90 hover:bg-ocean-mid/40'
                }`}
              >
                <Icon className="h-5 w-5 text-ochre-bright" />
                {link.label}
              </Link>
            );
          })}
          <div className="pt-4 border-t border-ocean-mid/30">
            <Link
              href="/admin/login"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-ochre px-4 py-3 text-center text-sm font-semibold text-white"
            >
              <UserCheck className="w-4 h-4" />
              Login Perangkat Desa
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
