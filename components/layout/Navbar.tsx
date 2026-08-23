'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Anchor, Menu, X, FileText, Search, UserCheck, Home, Info } from 'lucide-react';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Beranda', icon: Home },
    { href: '/profil', label: 'Profil Desa', icon: Info },
    { href: '/layanan-surat', label: 'Ajukan Surat', icon: FileText },
    { href: '/cek-status', label: 'Cek Status', icon: Search },
  ];

  return (
    <header className="sticky top-0 z-50 bg-ocean-dark/95 backdrop-blur-md border-b border-ocean-mid/30 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-ochre/20 border border-ochre/40 flex items-center justify-center text-ochre group-hover:scale-105 transition-transform">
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
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-ocean-mid text-white shadow-sm'
                      : 'text-sand/90 hover:text-white hover:bg-ocean-mid/40'
                  }`}
                >
                  <Icon className="w-4 h-4 text-ochre" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* CTA & Admin Button */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/admin/login"
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-ochre/40 text-ochre hover:bg-ochre hover:text-white text-xs font-semibold tracking-wide transition-all duration-200"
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
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all ${
                  isActive
                    ? 'bg-ocean-mid text-white font-semibold'
                    : 'text-sand/90 hover:bg-ocean-mid/40'
                }`}
              >
                <Icon className="w-5 h-5 text-ochre" />
                {link.label}
              </Link>
            );
          })}
          <div className="pt-4 border-t border-ocean-mid/30">
            <Link
              href="/admin/login"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-ochre text-white text-sm font-semibold text-center"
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
