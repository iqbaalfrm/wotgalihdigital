import React from 'react';
import Link from 'next/link';
import { Anchor, MapPin, Phone, Mail, Clock } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-auto border-t border-ocean-mid/20 bg-ocean-dark text-sand">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand & Description */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-ochre-bright/15 border border-ochre-bright/40 flex items-center justify-center text-ochre-bright">
                <Anchor className="w-5 h-5" />
              </div>
              <span className="font-serif text-xl font-bold text-sand">
                Pemerintah Desa Wotgalih
              </span>
            </div>
            <p className="text-sm text-sand-dark/80 max-w-md leading-relaxed">
              Portal Layanan Surat Online & Informasi Publik Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal. Diprakarsai melalui program kerja KKN Mahasiswa Teknik Informatika.
            </p>
            <div className="flex items-center gap-2 pt-2 font-mono text-xs text-ochre-bright">
              <Anchor className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Sistem Pelayanan Administrasi Desa Digital Wotgalih</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h2 className="font-serif text-base font-bold uppercase tracking-wide text-sand">
              Layanan Warga
            </h2>
            <ul className="space-y-2 text-sm text-sand-dark/80">
              <li>
                <Link href="/" className="hover:text-ochre-bright transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/profil" className="hover:text-ochre-bright transition-colors">
                  Profil &amp; Struktur Desa
                </Link>
              </li>
              <li>
                <Link href="/berita" className="hover:text-ochre-bright transition-colors">
                  Berita Desa
                </Link>
              </li>
              <li>
                <Link href="/agenda" className="hover:text-ochre-bright transition-colors">
                  Agenda Desa
                </Link>
              </li>
              <li>
                <Link href="/produk-hukum" className="hover:text-ochre-bright transition-colors">
                  Produk Hukum
                </Link>
              </li>
              <li>
                <Link href="/informasi-publik" className="hover:text-ochre-bright transition-colors">
                  Informasi Publik
                </Link>
              </li>
              <li>
                <Link href="/layanan-surat/katalog" className="hover:text-ochre-bright transition-colors">
                  Katalog Layanan
                </Link>
              </li>
              <li>
                <Link href="/layanan-surat" className="hover:text-ochre-bright transition-colors">
                  Form Pengajuan Surat
                </Link>
              </li>
              <li>
                <Link href="/cek-status" className="hover:text-ochre-bright transition-colors">
                  Cek Status Pengajuan
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-xs text-sand-dark/80 transition-colors hover:text-ochre-bright">
                  • Panel Login Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-3">
            <h2 className="font-serif text-base font-bold uppercase tracking-wide text-sand">
              Kantor Desa
            </h2>
            <ul className="space-y-2.5 text-xs text-sand-dark/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-ochre-bright shrink-0 mt-0.5" />
                <span>Jl. Raya Desa Wotgalih, Kec. Jatinegara, Kab. Tegal, Jawa Tengah 52472</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-ochre-bright shrink-0" />
                <span>(0283) 8901-WOTGALIH</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-ochre-bright shrink-0" />
                <span>pemdes@wotgalih.desa.id</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-ochre-bright shrink-0" />
                <span>Senin - Jumat: 08.00 - 15.00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ocean-mid/20 pt-6 text-xs text-sand-dark/80 sm:flex-row">
          <p>© 2026 KKN Teknik Informatika - Pemerintah Desa Wotgalih. Hak Cipta Dilindungi.</p>
          <p className="font-mono text-[11px]">Kabupaten Tegal • Jawa Tengah</p>
        </div>
      </div>
    </footer>
  );
};
