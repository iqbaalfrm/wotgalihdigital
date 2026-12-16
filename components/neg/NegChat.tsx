'use client';

import React, { useRef, useState } from 'react';

type Msg = { role: 'user' | 'ai'; text: string };

function aiReply(question: string): string {
  const q = question.toLowerCase();
  if (/jam|buka|operasional|layanan/.test(q))
    return 'Kantor Desa wotgalih melayani warga pada Senin–Jumat pukul 08.00–15.00 WIB. Untuk layanan surat online, Anda dapat mengakses menu Layanan Online 24 jam.';
  if (/alamat|lokasi|kantor|dimana|di mana/.test(q))
    return 'Kantor Desa wotgalih beralamat di Jalan Dr. Husein Kartasasmita No.196, wotgalih, Kecamatan Banjar, Kota Banjar, Jawa Barat.';
  if (/surat|domisili|sku|sktm|ktp|kk|nikah/.test(q))
    return 'Anda dapat melihat daftar layanan surat beserta persyaratannya pada halaman Layanan Surat, lalu mengajukan langsung melalui situs desa tanpa perlu membuat akun.';
  if (/apbdes|anggaran|keuangan/.test(q))
    return 'Transparansi keuangan desa tersedia pada halaman Statistik APBDesa dan Infografis APBDes 2026.';
  if (/berita|kegiatan|agenda/.test(q))
    return 'Berita dan agenda kegiatan Desa wotgalih dapat dilihat pada menu Kegiatan Desa.';
  if (/kontak|telepon|telp|email|whatsapp|wa/.test(q))
    return 'Anda dapat menghubungi Desa wotgalih melalui telepon (0265) 2732968 atau email pemdes@wotgalih.id.';
  if (/pbb|pajak/.test(q))
    return 'Laporan dan pembayaran PBB-P2 dapat diakses melalui halaman Laporan PBB-P2 / Bayar PBB-P2 Online.';
  return 'Terima kasih atas pertanyaannya. Silakan jelajahi menu website untuk informasi lengkap, atau hubungi kantor desa pada jam pelayanan.';
}

export function NegChat() {
  const [panelOpen, setPanelOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'ai',
      text: 'Halo! Saya Desa AI, perangkat desa robot pertama di Indonesia. Tanyakan informasi desa atau layanan yang Anda butuhkan.',
    },
  ]);
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  const closeAll = () => {
    setPanelOpen(false);
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    const next: Msg[] = [...messages, { role: 'user', text }];
    next.push({ role: 'ai', text: aiReply(text) });
    setMessages(next);
    setInput('');
    setTimeout(() => {
      if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    }, 20);
  };

  return (
    <div
      id="desa-public-chat"
      style={{ ['--dpc-accent' as string]: '#4aab89' }}
      data-logged-in="0"
    >
      <button
        type="button"
        className="dpc-invite"
        data-action="invite"
        aria-label="Buka pilihan chat"
        onClick={() => setPanelOpen(true)}
      >
        <span className="dpc-invite-dot" aria-hidden="true" />
        <span>
          <strong>Tanya Desa AI langsung</strong>
          <small>AI siap menjawab 24 jam</small>
        </span>
      </button>
      <button
        type="button"
        className="dpc-launcher"
        aria-label="Buka pilihan chat"
        aria-expanded={panelOpen}
        onClick={() => setPanelOpen((v) => !v)}
      >
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M6 15.2a9.7 9.7 0 0 1 19.4 0 9.7 9.7 0 0 1-9.7 9.7c-1.5 0-2.8-.3-4-.9L6 26l1.6-5.3A9.6 9.6 0 0 1 6 15.2Z" />
          <path d="M11.5 15.5h.1m4.1 0h.1m4.1 0h.1" />
        </svg>
      </button>

      <section className="dpc-panel" aria-label="Desa AI" hidden={!panelOpen}>
        <header className="dpc-topbar">
          <div className="dpc-avatar dpc-avatar-light dpc-ai-icon" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/neg/theme/icon-desa-ai.png" alt="" />
          </div>
          <div className="dpc-heading">
            <strong>Desa AI</strong>
            <small>
              <span className="dpc-online" /> Siap membantu
            </small>
          </div>
          <button
            type="button"
            className="dpc-icon-button"
            data-action="close"
            aria-label="Tutup chat"
            onClick={closeAll}
          >
            ×
          </button>
        </header>
        <div className="dpc-messages" role="log" aria-live="polite" ref={listRef}>
          <div className="dpc-day">Percakapan</div>
          {messages.map((m, i) => (
            <div
              key={i}
              className={`dpc-message ${m.role === 'ai' ? 'dpc-answer' : 'dpc-question'}`}
            >
              {m.text}
            </div>
          ))}
        </div>
        <div className="dpc-compose">
          <form className="dpc-form" onSubmit={send}>
            <label className="dpc-sr" htmlFor="dpc-question">
              Pertanyaan
            </label>
            <textarea
              id="dpc-question"
              rows={1}
              maxLength={1000}
              placeholder="Tulis pesan..."
              required
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  const fake = { preventDefault: () => {} } as React.FormEvent;
                  send(fake);
                }
              }}
            />
            <button type="submit" aria-label="Kirim pesan">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m3 4 18 8-18 8 3-8-3-8Zm3 8h15" />
              </svg>
            </button>
          </form>
          <p className="dpc-note">
            Jawaban dibuat oleh AI dan mungkin keliru. Jangan kirim NIK, kata sandi, atau
            data pribadi di sini.
          </p>
        </div>
      </section>
    </div>
  );
}
