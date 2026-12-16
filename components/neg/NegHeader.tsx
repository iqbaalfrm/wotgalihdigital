'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MAIN_NAV, type NegNavItem } from './nav-data';

function isExternal(href?: string) {
  return Boolean(href && /^https?:\/\//.test(href));
}

function SmartLink({
  href,
  className,
  children,
  onClick,
  ...rest
}: {
  href?: string;
  className?: string;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'>) {
  const target = href || '#';
  if (isExternal(target)) {
    return (
      <a
        href={target}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        {...rest}
      >
        {children}
      </a>
    );
  }
  if (target === '#') {
    return (
      <a href="#/" className={className} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={target} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}

function DesktopItem({
  item,
  depth,
  isLastTwo,
}: {
  item: NegNavItem;
  depth: number;
  isLastTwo?: boolean;
}) {
  const hasChildren = Boolean(item.children?.length);
  const liClass =
    depth === 0
      ? `main-nav-li${hasChildren ? ' ng-has-children' : ''}${isLastTwo ? ' ng-align-right' : ''}`
      : `main-sub-menu-li${hasChildren ? ' ng-has-children' : ''}`;
  const aClass = depth === 0 ? 'main-nav-li-a' : 'main-sub-menu-a';

  return (
    <li className={liClass}>
      <SmartLink href={item.href || '#'} className={aClass}>
        {item.label}
      </SmartLink>
      {hasChildren && (
        <ul role="list" className="main-sub-menu">
          {item.children!.map((child) => (
            <DesktopItem key={child.label + (child.href || '')} item={child} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

function MobileItem({
  item,
  depth,
  openKeys,
  toggleKey,
  onNavigate,
}: {
  item: NegNavItem;
  depth: number;
  openKeys: Record<string, boolean>;
  toggleKey: (key: string) => void;
  onNavigate: () => void;
}) {
  const hasChildren = Boolean(item.children?.length);
  const key = `${depth}:${item.label}:${item.href || ''}`;
  const open = Boolean(openKeys[key]);

  return (
    <li className={`mobile-nav-menus-list${hasChildren ? ' ng-has-submenu' : ''}${open ? ' ng-open' : ''}`}>
      <SmartLink
        href={item.href || '#'}
        className="mobile-nav-menus-li-a"
        onClick={(e) => {
          if (hasChildren) {
            e.preventDefault();
            toggleKey(key);
          } else {
            onNavigate();
          }
        }}
      >
        {item.label}
        {hasChildren && <span className="mobile-nav-toggle-icon" aria-hidden="true" />}
      </SmartLink>
      {hasChildren && (
        <ul role="list" className="mobile-nav-menus">
          {item.children!.map((child) => (
            <MobileItem
              key={child.label + (child.href || '')}
              item={child}
              depth={depth + 1}
              openKeys={openKeys}
              toggleKey={toggleKey}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

const ChevronIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export function NegHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [navItems, setNavItems] = useState<NegNavItem[]>(MAIN_NAV);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openKeys, setOpenKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    fetch('/api/public/menu', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json?.success && Array.isArray(json.items) && json.items.length > 0) {
          setNavItems(json.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    // close drawer on navigation
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.classList.add('ng-mobile-nav-open');
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.body.classList.remove('ng-mobile-nav-open');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    return () => {
      document.body.classList.remove('ng-mobile-nav-open');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, []);

  const toggleKey = (key: string) =>
    setOpenKeys((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <>
      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          className="mobile-nav"
          id="ngMobileNav"
          style={{ display: 'flex' }}
          role="dialog"
          aria-modal="true"
          aria-label="Menu Navigasi Mobile"
        >
          <div className="main-header">
            <div className="main-container">
              <div className="header-content">
                <Link href="/" title="Kembali ke Beranda" className="main-logo ng-brand ng-brand--light">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/neg/theme/logo-kab-tegal.svg"
                    loading="lazy"
                    alt="Lambang Kabupaten Tegal"
                    className="ng-brand-emblem"
                  />
                  <span className="ng-brand-text">
                    <span className="ng-brand-title">DESA WOTGALIH</span>
                    <span className="ng-brand-sub">KECAMATAN JATINEGARA TEGAL</span>
                  </span>
                </Link>
                <a
                  href="#/"
                  className="ng-mobile-close-btn"
                  aria-label="Tutup Menu"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                  }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
          <div className="mobile-nav-scroll-content">
            <div id="menu-umum">
              <div className="main-mobile-nav">
                <ul role="list" className="mobile-nav-menus">
                  {navItems.map((item) => (
                    <MobileItem
                      key={item.label + (item.href || '')}
                      item={item}
                      depth={0}
                      openKeys={openKeys}
                      toggleKey={toggleKey}
                      onNavigate={() => setMobileOpen(false)}
                    />
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <header
        className={`main-header${scrolled ? ' ng-header-scrolled' : ''}`}
        id="desktop-header"
      >
        <div className="main-container">
          <div className="header-content">
            <Link href="/" className="ng-logo-link ng-brand" title="Beranda Desa Wotgalih">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/neg/theme/logo-kab-tegal.svg"
                alt="Lambang Kabupaten Tegal"
                className="ng-brand-emblem"
              />
              <span className="ng-brand-text">
                <span className="ng-brand-title">DESA WOTGALIH</span>
                <span className="ng-brand-sub">KECAMATAN JATINEGARA TEGAL</span>
              </span>
            </Link>

            <div className="ng-header-nav-group">
              <ul role="list" className="main-nav">
                {navItems.map((item, idx) => (
                  <DesktopItem
                    key={item.label}
                    item={item}
                    depth={0}
                    isLastTwo={idx >= navItems.length - 2}
                  />
                ))}
                <li className="main-menu-li">
                  <Link href="/layanan-surat">
                    <div className="sign-in-btn-1">
                      <div className="sign-in-btn-1-container">
                        <div>PELAYANAN&nbsp;ONLINE</div>
                      </div>
                    </div>
                  </Link>
                </li>
              </ul>
            </div>

            <a
              href="#/"
              className="btn-menu-mobile"
              aria-label="Buka Menu Navigasi"
              role="button"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(true);
              }}
            >
              <span className="ng-burger-lines" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </a>
          </div>
        </div>
      </header>
    </>
  );
}

export { ChevronIcon };
