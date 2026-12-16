import React from 'react';
import Link from 'next/link';

const CONTACT = {
  address:
    'Jl. Raya Desa Wotgalih No. 01, Kec. Jatinegara, Kab. Tegal, Jawa Tengah 52473',
  phone: '(0283) 887123 / 0812-3456-7801',
  email: 'pemdes@wotgalih.id',
  hours: 'Sen-Jum 08:00 - 15:00 WIB',
};

const MAP_EMBED =
  'https://www.google.com/maps?q=Balai%20Desa%20Wotgalih%2C%20Jatinegara%2C%20Kabupaten%20Tegal&z=15&output=embed';
const MAP_LINK =
  'https://www.google.com/maps/search/?api=1&query=Balai%20Desa%20Wotgalih%2C%20Jatinegara%2C%20Kabupaten%20Tegal';

export function NegFooter() {
  return (
    <footer className="footer wf-section ng-footer-compact">
      <div className="main-container">
        <div className="ng-footer-grid">
          <div className="ng-footer-brand">
            <Link href="/" title="Beranda Desa Wotgalih" className="ng-footer-logo-link">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/neg/theme/logo-kab-tegal.svg"
                alt="Lambang Kabupaten Tegal"
                className="ng-footer-logo ng-footer-logo--tegal"
              />
            </Link>
            <p className="ng-footer-about">
              Desa Wotgalih merupakan desa di Kecamatan Jatinegara, Kabupaten Tegal, Jawa
              Tengah, yang berkomitmen menghadirkan pelayanan publik yang mudah, terbuka,
              dan dekat dengan masyarakat.
            </p>
            <ul className="ng-footer-contact">
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{CONTACT.address}</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
                </svg>
                <span className="ng-num">{CONTACT.phone}</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 6-10 7L2 6" />
                </svg>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span className="ng-num">{CONTACT.hours}</span>
              </li>
            </ul>
            <div className="ng-footer-cta-row">
              <Link href="/cek-status" className="ng-footer-cta">
                Cek Status Pengajuan
              </Link>
              <Link href="/layanan-surat" className="ng-footer-cta">
                Ajukan Surat Online
              </Link>
            </div>
            <div className="ng-footer-social">
              <a
                href="https://www.facebook.com/desa wotgalih"
                target="_blank"
                rel="nofollow noopener noreferrer"
                aria-label="Facebook Desa Wotgalih"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/neg/theme/fb-footer.svg" alt="" />
              </a>
              <a
                href="https://www.instagram.com/desa_wotgalih/"
                target="_blank"
                rel="nofollow noopener noreferrer"
                aria-label="Instagram Desa Wotgalih"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/neg/theme/ig-footer.svg" alt="" />
              </a>
              <a
                href="https://www.youtube.com/@wotgalihtv/"
                target="_blank"
                rel="nofollow noopener noreferrer"
                aria-label="YouTube Desa Wotgalih"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/neg/theme/yt-footer.svg" alt="" />
              </a>
            </div>
          </div>

          <div className="ng-footer-map">
            <h3>Lokasi Balai Desa</h3>
            <iframe
              title="Peta lokasi Balai Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal"
              src={MAP_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <a href={MAP_LINK} target="_blank" rel="noopener noreferrer">
              Buka di Google Maps ↗
            </a>
          </div>
        </div>
      </div>
      <div className="footer-copyright ng-footer-copy">
        <div className="main-container ng-footer-copy-inner">
          <span>&copy; 2026 Desa Wotgalih — Hak Cipta Dilindungi Undang-undang</span>
          <span>
            Dibangun dengan teknologi{' '}
            <a href="http://demil.id" target="_blank" rel="noopener noreferrer">
              <strong>Demil.ID</strong>
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
