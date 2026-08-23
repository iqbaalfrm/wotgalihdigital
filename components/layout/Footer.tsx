import React from 'react';
import Link from 'next/link';
import { Anchor, MapPin, Phone, Mail, Clock } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-ocean-dark text-sand border-t border-ocean-mid/30 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand & Description */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-ochre/20 border border-ochre/40 flex items-center justify-center text-ochre">
                <Anchor className="w-5 h-5" />
              </div>
              <span className="font-serif text-xl font-bold text-sand">
                Pemerintah Desa Wotgalih
              </span>
            </div>
            <p className="text-sm text-sand-dark/80 max-w-md leading-relaxed">
              Portal Layanan Surat Online & Informasi Publik Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal. Diprakarsai melalui program kerja KKN Mahasiswa Teknik Informatika.
            </p>
            <div className="pt-2 text-xs text-ochre font-mono">
              ⚓ Sistem Pelayanan Administrasi Desa Digital Wotgalih
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-serif text-base font-bold text-sand tracking-wide uppercase">
              Layanan Warga
            </h4>
            <ul className="space-y-2 text-sm text-sand-dark/80">
              <li>
                <Link href="/" className="hover:text-ochre transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/profil" className="hover:text-ochre transition-colors">
                  Profil & Struktur Desa
                </Link>
              </li>
              <li>
                <Link href="/layanan-surat" className="hover:text-ochre transition-colors">
                  Form Pengajuan Surat
                </Link>
              </li>
              <li>
                <Link href="/cek-status" className="hover:text-ochre transition-colors">
                  Cek Status Pengajuan
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-ochre transition-colors text-xs text-ocean-light">
                  • Panel Login Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-3">
            <h4 className="font-serif text-base font-bold text-sand tracking-wide uppercase">
              Kantor Desa
            </h4>
            <ul className="space-y-2.5 text-xs text-sand-dark/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
                <span>Jl. Raya Desa Wotgalih, Kec. Jatinegara, Kab. Tegal, Jawa Tengah 52472</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-ochre shrink-0" />
                <span>(0283) 8901-WOTGALIH</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-ochre shrink-0" />
                <span>pemdes@wotgalih.desa.id</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-ochre shrink-0" />
                <span>Senin - Jumat: 08.00 - 15.00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-ocean-mid/20 flex flex-col sm:flex-row items-center justify-between text-xs text-sand-dark/60 gap-4">
          <p>© 2026 KKN Teknik Informatika - Pemerintah Desa Wotgalih. Hak Cipta Dilindungi.</p>
          <p className="font-mono text-[11px]">Kabupaten Tegal • Jawa Tengah</p>
        </div>
      </div>
    </footer>
  );
};
