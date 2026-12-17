'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { NegHeader } from '@/components/neg/NegHeader';
import { NegFooter } from '@/components/neg/NegFooter';
import { NegSearch } from '@/components/neg/NegSearch';

// Order mirrors the reference site's <head> stylesheet order.
const NEG_CSS = [
  '/neg/css/main.css',
  '/neg/css/demil-citizen.webflow.css',
  '/neg/css/style-core.css',
  '/neg/css/style-neg.css',
  '/neg/css/citizen.css',
  '/neg/css/wotgalih-redesign.css',
  '/neg/css/magnific-popup.min.css',
  '/neg/css/public-chat.css',
  '/neg/css/blog-search.css',
  '/neg/css/font-awesome.min.css',
  '/neg/css/search-dhp.css',
  '/neg/css/local-overrides.css',
];

export function PublicWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const isHome = pathname === '/';
  const isEmbed = pathname === '/peta-embed';

  useEffect(() => {
    const body = document.body;
    if (isAdmin || isEmbed) {
      body.classList.remove('ng-is-home', 'ng-inner-page', 'ng-mobile-nav-open');
      return;
    }
    body.classList.toggle('ng-is-home', isHome);
    body.classList.toggle('ng-inner-page', !isHome);
    body.classList.remove('neg-admin');
  }, [isAdmin, isHome, isEmbed]);

  if (isAdmin) {
    return <>{children}</>;
  }

  if (isEmbed) {
    return (
      <>
        {NEG_CSS.map((href) => (
          // eslint-disable-next-line @next/next/no-page-custom-font
          <link key={href} rel="stylesheet" href={href} />
        ))}
        {children}
      </>
    );
  }

  return (
    <>
      {NEG_CSS.map((href) => (
        // eslint-disable-next-line @next/next/no-page-custom-font
        <link key={href} rel="stylesheet" href={href} />
      ))}
      <div className="wrapper">
        <div className={isHome ? 'ng-home' : undefined}>
          <NegHeader />
          <main>{children}</main>
          <NegFooter />
          <NegSearch />
        </div>
      </div>
    </>
  );
}
