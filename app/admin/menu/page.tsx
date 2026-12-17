'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { confirmAction } from '@/lib/swal';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminInput,
  PageHeader,
} from '@/components/admin/ui';
import type { NegNavItem } from '@/components/neg/nav-data';

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neg-ink/10 bg-white text-neg-ink-secondary transition hover:bg-neg-surface-alt hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function MenuItemsEditor({
  items,
  depth,
  onChange,
}: {
  items: NegNavItem[];
  depth: number;
  onChange: (next: NegNavItem[]) => void;
}) {
  const update = (index: number, item: NegNavItem) =>
    onChange(items.map((it, i) => (i === index ? item : it)));
  const remove = (index: number) => onChange(items.filter((_, i) => i !== index));
  const move = (index: number, dir: number) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const addChild = (index: number) => {
    update(index, {
      ...items[index],
      children: [...(items[index].children || []), { label: 'Submenu Baru', href: '#' }],
    });
  };

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="rounded-xl border border-neg-ink/10 bg-neg-surface-alt/60 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="flex-1">
              <AdminInput
                label={depth === 0 ? 'Menu Utama' : 'Submenu'}
                value={item.label}
                onChange={(e) => update(i, { ...item, label: e.target.value })}
                placeholder="Label menu"
              />
            </div>
            <div className="flex-1">
              <AdminInput
                label="URL Tujuan"
                value={item.href || ''}
                onChange={(e) => update(i, { ...item, href: e.target.value })}
                placeholder="/visi-misi-kepala-desa atau https://..."
              />
            </div>
            <div className="flex shrink-0 gap-1.5">
              <IconButton label="Naik" onClick={() => move(i, -1)} disabled={i === 0}>
                <ArrowUp className="h-4 w-4" />
              </IconButton>
              <IconButton
                label="Turun"
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
              >
                <ArrowDown className="h-4 w-4" />
              </IconButton>
              <IconButton label="Hapus item" onClick={() => remove(i)}>
                <Trash2 className="h-4 w-4" />
              </IconButton>
            </div>
          </div>

          {item.children && item.children.length > 0 ? (
            <div className="mt-3 border-l-2 border-brand-100 pl-4">
              <MenuItemsEditor
                items={item.children}
                depth={depth + 1}
                onChange={(children) => update(i, { ...item, children })}
              />
            </div>
          ) : null}

          {depth < 2 ? (
            <div className="mt-3">
              <AdminButton
                variant="soft"
                size="sm"
                onClick={() => addChild(i)}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                Tambah Submenu
              </AdminButton>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default function AdminMenuPage() {
  const [menu, setMenu] = useState<NegNavItem[]>([]);
  const [defaultItems, setDefaultItems] = useState<NegNavItem[]>([]);
  const [isCustom, setIsCustom] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(
    null
  );

  const load = useCallback(async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/menu');
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal memuat menu.' });
        return;
      }
      setMenu(json.items);
      setDefaultItems(json.defaultItems || json.items);
      setIsCustom(Boolean(json.isCustom));
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (menu.length === 0) {
      setMessage({ type: 'error', text: 'Minimal harus ada satu menu utama.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/menu', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: menu }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessage({ type: 'error', text: json.error || 'Gagal menyimpan menu.' });
        return;
      }
      setMenu(json.items);
      setIsCustom(true);
      setMessage({ type: 'success', text: json.message || 'Menu berhasil disimpan.' });
    } catch {
      setMessage({ type: 'error', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setSaving(false);
    }
  };

  const addTopLevel = () => {
    setMenu([...menu, { label: 'Menu Baru', href: '#' }]);
  };

  const useDefaultMenu = async () => {
    if (!(await confirmAction({ title: 'Reset Menu?', text: 'Muat ulang struktur menu bawaan? Klik Simpan untuk menerapkannya.', confirmButtonText: 'Ya, Muat Ulang', danger: false }))) return;
    setMenu(defaultItems);
    setMessage({
      type: 'info',
      text: 'Menu bawaan telah dimuat di editor. Klik Simpan Menu untuk menerapkan ke website.',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Konten Website"
        title="Menu Navigasi Landing Page"
        description="Atur label, tautan, urutan, dan submenu pada navbar landing page: Pemerintah Desa, Berita Desa, PPID, dan Statistik."
        actions={
          <>
            <AdminButton
              variant="outline"
              onClick={load}
              leftIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />}
            >
              Refresh
            </AdminButton>
            <AdminButton
              variant="outline"
              onClick={useDefaultMenu}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Menu Bawaan
            </AdminButton>
            <AdminButton
              onClick={save}
              isLoading={saving}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Simpan Menu
            </AdminButton>
          </>
        }
      />

      {message ? <AdminAlert type={message.type}>{message.text}</AdminAlert> : null}

      <AdminCard className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-neg-ink/[0.07] pb-4">
          <div>
            <h2 className="font-admin text-base font-bold text-neg-ink">Struktur Menu Navbar</h2>
            <p className="mt-0.5 text-xs text-neg-ink-muted">
              {isCustom
                ? 'Menu kustom aktif — perubahan tampil di seluruh halaman publik.'
                : 'Menggunakan menu bawaan. Simpan untuk membuat versi kustom.'}
            </p>
          </div>
          <span className="rounded-full bg-neg-tint px-2.5 py-1 text-[11px] font-semibold text-brand-700">
            {menu.length} menu utama
          </span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-neg-tint-2" />
            ))}
          </div>
        ) : (
          <MenuItemsEditor items={menu} depth={0} onChange={setMenu} />
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <AdminButton
            variant="outline"
            onClick={addTopLevel}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Tambah Menu Utama
          </AdminButton>
          <span className="text-[11px] text-neg-ink-muted">
            Kosongkan URL atau isi &ldquo;#&rdquo; untuk menu yang hanya berisi dropdown.
          </span>
        </div>
      </AdminCard>
    </div>
  );
}
