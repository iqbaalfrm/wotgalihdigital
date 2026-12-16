'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type Entry = { title: string; url: string; kind: string; cat: string };

const FILTERS = ['Semua', 'Layanan', 'Informasi', 'Berita', 'Agenda'] as const;

function classify(url: string, kind: string): string {
  if (url.startsWith('/baca/') || url.startsWith('/berita')) return 'Berita';
  if (url.startsWith('/agenda')) return 'Agenda';
  if (
    url.startsWith('/layanan-surat') ||
    url.startsWith('/citizen') ||
    url.startsWith('/home/') ||
    url.startsWith('/lapak') ||
    url.startsWith('/jobs') ||
    url.startsWith('/aduan') ||
    url.startsWith('/suara-warga') ||
    url.startsWith('/survei')
  )
    return 'Layanan';
  if (kind === 'Berita') return 'Berita';
  return 'Informasi';
}

export function NegSearch() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Semua');
  const [activeIndex, setActiveIndex] = useState(0);
  const [remoteEntries, setRemoteEntries] = useState<Entry[]>([]);

  const openSearch = useCallback((initialQuery = '') => {
    setQuery(initialQuery);
    setFilter('Semua');
    setActiveIndex(0);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    dialogRef.current?.close();
  }, []);

  // load index lazily
  useEffect(() => {
    if (!open || loaded) return;
    fetch('/neg/search-index.json')
      .then((r) => r.json())
      .then((list: { title: string; url: string; kind: string }[]) => {
        const mapped: Entry[] = list.map((e) => ({
          ...e,
          cat: classify(e.url, e.kind),
        }));
        // dedupe by url
        const seen = new Set<string>();
        setEntries(mapped.filter((e) => (seen.has(e.url) ? false : seen.add(e.url))));
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, [open, loaded]);

  // pencarian konten dari database (berita, agenda, produk hukum, informasi publik, layanan)
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setRemoteEntries([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/search?q=' + encodeURIComponent(q), {
          signal: controller.signal,
        });
        const json = await res.json();
        const mapped: Entry[] = [];
        for (const group of json.groups || []) {
          const cat =
            group.label === 'Berita'
              ? 'Berita'
              : group.label === 'Agenda'
                ? 'Agenda'
                : group.label === 'Layanan Surat'
                  ? 'Layanan'
                  : 'Informasi';
          for (const item of group.items || []) {
            mapped.push({
              title: item.title,
              url: item.href,
              kind: group.label,
              cat,
            });
          }
        }
        setRemoteEntries(mapped);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setRemoteEntries([]);
        }
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // native dialog open/close
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      if (!dlg.open) dlg.showModal();
      setTimeout(() => inputRef.current?.focus(), 30);
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open]);

  // global triggers (delegated, works for raw HTML content too)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const searchTrigger = target.closest('[data-portal-search]');
      if (searchTrigger) {
        e.preventDefault();
        openSearch();
        return;
      }
      const queryTrigger = target.closest('[data-portal-query]');
      if (queryTrigger) {
        e.preventDefault();
        openSearch(queryTrigger.getAttribute('data-portal-query') || '');
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => {
          if (!v) {
            setQuery('');
            setFilter('Semua');
          }
          return !v;
        });
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [openSearch]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const combine = q.length >= 2 ? [...remoteEntries, ...entries] : entries;
    const seen = new Set<string>();
    return combine
      .filter((e) => {
        if (filter !== 'Semua' && e.cat !== filter) return false;
        if (!q) return true;
        return e.title.toLowerCase().includes(q) || e.url.toLowerCase().includes(q);
      })
      .filter((e) => {
        const key = e.url + '|' + e.title.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 30);
  }, [entries, remoteEntries, query, filter]);

  const go = (url: string) => {
    close();
    if (/^https?:\/\//.test(url)) window.location.href = url;
    else router.push(url);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[activeIndex]) go(results[activeIndex].url);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="dhp-search"
      id="dhp-search"
      aria-label="Pencarian website desa"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
    >
      <div className="dhp-search-brand">
        <strong>Temukan yang Anda perlukan.</strong>
        <button type="button" className="dhp-close" aria-label="Tutup pencarian" onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className="dhp-search-head">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7.5" />
          <path d="m16 16 5 5" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          id="dhp-query"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Apa yang ingin Anda temukan?"
          aria-label="Cari di website desa"
          autoComplete="off"
          maxLength={160}
        />
      </div>
      <div className="dhp-filters" aria-label="Kategori hasil">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            data-filter={f}
            aria-pressed={filter === f}
            onClick={() => {
              setFilter(f);
              setActiveIndex(0);
            }}
          >
            {f === 'Informasi' ? 'Informasi desa' : f}
          </button>
        ))}
      </div>
      <div className="dhp-results" id="dhp-results" aria-live="polite">
        {!query && !loaded && (
          <div className="dhp-empty">
            <strong>Memuat pencarian…</strong>
          </div>
        )}
        {loaded && results.length === 0 && (
          <div className="dhp-empty">
            <strong>Belum ada hasil yang cocok.</strong>
            Coba gunakan kata kunci lain seperti &ldquo;surat&rdquo;, &ldquo;berita&rdquo;, atau
            &ldquo;APBDes&rdquo;.
          </div>
        )}
        {results.length > 0 && (
          <>
            <p className="dhp-result-label">
              {query ? `Hasil untuk “${query}”` : 'Jelajahi halaman desa'}
            </p>
            {results.map((r, i) => (
              <a
                key={r.url + r.title}
                href={r.url}
                className="dhp-result"
                style={i === activeIndex ? { background: '#f2f9f8' } : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(r.url);
                }}
                onMouseEnter={() => setActiveIndex(i)}
              >
                <span className="dhp-result-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                  </svg>
                </span>
                <span className="dhp-result-text">
                  <strong>{r.title}</strong>
                  <small>
                    {r.cat} · {r.url}
                  </small>
                </span>
                <span aria-hidden="true">›</span>
              </a>
            ))}
          </>
        )}
      </div>
      <div className="dhp-search-foot">
        <span>&uarr; &darr; Pilih hasil &nbsp; &crarr; Buka &nbsp; Esc Tutup</span>
        <span>
          Jelajahi Desa wotgalih <span aria-hidden="true">&#8599;&#65038;</span>
        </span>
      </div>
    </dialog>
  );
}
