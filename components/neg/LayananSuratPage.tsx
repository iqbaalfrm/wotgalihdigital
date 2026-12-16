'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { NegPage } from './NegPage';
import { PengajuanSuratForm } from '@/components/forms/PengajuanSuratForm';
import { SURAT_LIST, type SuratItem } from '@/lib/surat-forms';

export function LayananSuratPage({ html }: { html: string }) {
  const [surat, setSurat] = useState<SuratItem | null>(null);
  const [mountEl, setMountEl] = useState<HTMLElement | null>(null);
  // memo agar re-render state tidak mereset DOM hasil script katalog
  const staticContent = useMemo(() => <NegPage html={html} />, [html]);

  useEffect(() => {
    let last = '';
    const sync = () => {
      const applyEl = document.getElementById('sc-apply');
      const href = applyEl?.getAttribute('href') || '';
      if (!href || href === last) return;
      const found = SURAT_LIST.find((s) => s.url === href);
      if (found) {
        last = href;
        setSurat(found);
      }
    };

    sync();
    // amati perubahan href dari script katalog (termasuk jika DOM di-render ulang)
    const obs = new MutationObserver(sync);
    obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['href'] });

    const syncMount = () => {
      const el = document.getElementById('sc-form-mount');
      if (el) setMountEl((prev) => (prev === el ? prev : el));
      sync();
    };
    syncMount();
    const timers = [50, 150, 400, 900, 1600].map((ms) => window.setTimeout(syncMount, ms));

    return () => {
      obs.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return (
    <>
      {staticContent}
      {mountEl && surat
        ? createPortal(
            <section className="ps-inline-section" aria-label="Formulir pengajuan surat">
              <div className="main-container">
                <PengajuanSuratForm key={surat.id} surat={surat} embedded />
              </div>
            </section>,
            mountEl
          )
        : null}
    </>
  );
}

export default LayananSuratPage;
