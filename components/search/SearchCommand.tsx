'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Search, X } from 'lucide-react';

interface SearchItem {
  title: string;
  subtitle: string;
  href: string;
}

interface SearchGroup {
  label: string;
  items: SearchItem[];
}

export function SearchCommand() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [groups, setGroups] = useState<SearchGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
    setQuery('');
    setGroups([]);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const keyword = query.trim();

    if (keyword.length < 2) {
      setGroups([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(keyword)}`
        );
        const json = await res.json();
        if (active) {
          setGroups(json.success ? json.groups : []);
        }
      } catch (error) {
        if (active) setGroups([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const firstResult = groups[0]?.items[0];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Cari layanan, berita, atau informasi"
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-sand/20 px-2.5 text-xs font-semibold text-sand transition-colors hover:bg-ocean-mid/40 sm:px-3"
      >
        <Search className="h-4 w-4 text-ochre-bright" aria-hidden="true" />
        <span className="hidden sm:inline">Cari</span>
        <kbd className="hidden rounded border border-sand/20 px-1.5 py-0.5 font-mono text-[9px] text-sand-dark/80 lg:inline">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-ocean-dark/60 p-4 pt-[10vh] backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pencarian layanan dan informasi desa"
            className="w-full max-w-2xl overflow-hidden rounded-xl border border-ocean-mid/20 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-ocean-mid/10 px-4">
              <Search
                className="h-5 w-5 shrink-0 text-ocean-mid"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && firstResult) {
                    event.preventDefault();
                    go(firstResult.href);
                  }
                }}
                placeholder="Apa yang ingin Anda temukan?"
                aria-label="Kata kunci pencarian"
                className="h-14 flex-1 bg-transparent text-sm text-ocean-dark outline-none placeholder:text-ocean-mid"
              />
              {loading && (
                <Loader2
                  className="h-4 w-4 animate-spin text-ocean-mid"
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup pencarian"
                className="rounded-md p-1.5 text-ocean-mid hover:bg-sand"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {query.trim().length < 2 ? (
                <div className="px-3 py-8 text-center">
                  <p className="text-sm font-medium text-ocean-dark">
                    Cari layanan, berita, agenda, atau informasi desa.
                  </p>
                  <p className="mt-1 text-xs text-ocean-mid">
                    Ketik minimal 2 karakter. Gunakan Ctrl+K kapan saja.
                  </p>
                </div>
              ) : !loading && groups.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-ocean-mid">
                  Tidak ada hasil untuk “{query.trim()}”.
                </p>
              ) : (
                groups.map((group) => (
                  <section key={group.label} className="mb-2">
                    <p className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-ocean-mid">
                      {group.label}
                    </p>
                    {group.items.map((item) => (
                      <Link
                        key={`${group.label}-${item.href}-${item.title}`}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-sand"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-ocean-dark">
                            {item.title}
                          </span>
                          <span className="block truncate text-[11px] text-ocean-mid">
                            {item.subtitle}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-ochre">
                          Buka
                        </span>
                      </Link>
                    ))}
                  </section>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-ocean-mid/10 px-4 py-2 text-[10px] text-ocean-mid">
              <span>Enter untuk membuka hasil pertama</span>
              <span>Esc untuk menutup</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

