# Design System — Desa Wotgalih Digital

Arah visual: **Warm Coastal Editorial Minimalism**.
Tenang, lapang, fungsional, dan berkarakter lokal — bukan template SaaS, bukan “AI slop”.

---

## 1. Prinsip

1. **Hierarki dulu, dekorasi belakangan.** Minimalis berarti sedikit elemen dekoratif, bukan sedikit informasi.
2. **Satu aksen per layar.** Ochre hanya untuk aksi utama/aktif; coral hanya error; sea-green hanya sukses.
3. **Garis tipis lebih baik daripada shadow tebal.** Gunakan hairline dan ruang, bukan kartu bertumpuk.
4. **Konten nyata > ilustrasi generik.** Foto asli desa, nama, angka, dan tanggal yang benar.
5. **Aksesibilitas adalah bagian dari estetika.** Kontras AA, fokus terlihat, target sentuh 44px.
6. **Ikon fungsional, bukan hiasan.** Satu keluarga ikon (Lucide), stroke konsisten.

---

## 2. Warna

| Token | Hex | Penggunaan |
|---|---|---|
| `sand-light` | `#FAF5EA` | Background utama |
| `white` | `#FFFFFF` | Permukaan kartu/dokumen |
| `ocean-dark` | `#0F3540` | Teks utama, header gelap |
| `ocean-mid` | `#1F6F78` | Teks sekunder, garis aktif |
| `ocean-soft` | `#E6F2F4` | Highlight lembut, badge netral |
| `sand` | `#F5EDD8` | Permukaan alternatif, hover |
| `ochre` | `#7A4E1A` | Aksen utama, CTA, link aktif (kontras AA di latar terang) |
| `ochre-hover` | `#623E14` | Hover CTA |
| `ochre-bright` | `#E3A85C` | Aksen di atas latar gelap |
| `coral` | `#B8503A` | Error/ditolak |
| `sea-green` | `#3F7D58` | Sukses/disetujui |
| `border` | `rgba(15,53,64,0.12)` | Hairline, divider |

Aturan komposisi **60–30–10**:
- 60% sand-light
- 30% ocean-dark (teks/header)
- 10% ochre (aksi/aksen)

Jangan menampilkan ochre + coral + sea-green + ocean-mid sekaligus sebagai dekorasi.

### Token semantik (CSS variables)

| Token | Nilai HSL | Asal |
|---|---|---|
| `--background` | `41 62% 95%` | sand-light |
| `--foreground` | `193 62% 15%` | ocean-dark |
| `--card` | `0 0% 100%` | putih |
| `--primary` | `33 57% 51%` | ochre |
| `--secondary` | `186 59% 30%` | ocean-mid |
| `--muted` | `43 59% 90%` | sand |
| `--accent` | `189 39% 93%` | ocean-soft |
| `--destructive` | `10 52% 47%` | coral |
| `--border` / `--input` | `186 30% 85%` | garis |
| `--ring` | `33 57% 51%` | ochre |
| `--radius` | `0.75rem` | 12px |

---

## 3. Tipografi

| Peran | Font | Ukuran | Catatan |
|---|---|---|---|
| Display/H1 | Fraunces 600 | 48–64px desktop, 36–40 mobile | letter-spacing `-0.02em` |
| H2 | Fraunces 600 | 32–40px | |
| H3 | Fraunces 600 | 22–28px | |
| Body | Plus Jakarta Sans 400 | 16px minimum | line-height 1.5–1.7 |
| UI/label | Plus Jakarta Sans 500–600 | 14px | |
| Eyebrow/meta | JetBrains Mono 500 | 11–12px | uppercase, tracking lebar |
| Angka/kode | JetBrains Mono 500–700 | sesuai konteks | nomor pengajuan, tanggal |

Skala terbatas: **12 / 14 / 16 / 18 / 22 / 28 / 36 / 48 / 64**.
Jangan menambah ukuran baru di luar skala.

---

## 4. Spasi & Grid

- Skala 8pt: **4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96**.
- Section padding: 96–128px desktop, 64–80 tablet, 48 mobile.
- Container: max-width **1200–1280px**, padding horizontal 16–32px.
- Grid 12 kolom; layout asimetris **7/5** atau **8/4**.
- Jangan semua section center. Beri irama: kiri-berat, kanan-berat, full-bleed.

---

## 5. Radius & Elevasi

| Elemen | Radius |
|---|---|
| Input, button, badge kecil | 8–10px |
| Card/dokumen | 10–12px |
| Modal/sheet | 12–16px |
| Pill/tag | 999px (hanya badge) |

- Default **tanpa shadow**; gunakan hairline `border-ocean/10`.
- Shadow hanya untuk elemen mengambang: `0 8px 24px -12px rgba(15,53,64,0.18)`.
- Hindari `rounded-3xl` + `shadow-coastal` di semua kartu.

---

## 6. Ikon

- Keluarga tunggal: **Lucide**, stroke **1.5**.
- Ukuran: **16** inline, **20** tombol, **24** navigasi, **32–40** fitur.
- Gunakan wrapper `components/ui/Icon.tsx`.
- Ikon dekoratif: `aria-hidden`. Ikon bermakna: `aria-label`.
- Ikon-only button wajib punya tooltip + `aria-label`.
- Jangan memakai emoji sebagai ikon UI.
- Logo/crest desa: **custom SVG**, bukan dari icon set.

---

## 7. Komponen

### Button
- Varian: `primary` (ochre), `secondary` (ocean), `outline`, `ghost`, `danger`.
- Tinggi minimum 40px; target sentuh 44px.
- Gunakan `ButtonLink` untuk navigasi, bukan `<Link><Button>`.

### Input
- Label di atas, helper text di bawah, error coral.
- Background putih/sand-light, border hairline, focus ring ochre.
- `font-mono` untuk NIK, nomor pengajuan, nomor HP.

### Card
- Putih, hairline, radius 12px, tanpa shadow default.
- Opsional garis aksen ochre 2px di atas untuk kartu penting.

### Badge
- Pill kecil, dot status + teks.
- Warna mengikuti status: sand/ochre (diajukan), ocean (diproses), sea-green (disetujui/selesai), coral (ditolak).

### Table
- Header serif uppercase kecil, garis tipis, hover `sand-light`.
- Angka rata kanan/mono; status pakai Badge.

### Tabs
- Teks + indikator underline ochre; bukan pill ramai.
- Ikon Lucide 16px di kiri label.

### Dialog/Sheet
- Header `ocean-dark` + teks sand; body putih; footer aksi jelas.
- Maksimal 2 aksi utama.

---

## 8. Motion

- Durasi **150–250ms**, ease-out.
- Fade + translate 4–8px; hover cukup warna/underline.
- Hormati `prefers-reduced-motion`.
- Jangan pakai parallax berlebihan, blob mengambang, atau animasi tanpa tujuan.

---

## 9. Konten & Copy

- Spesifik: nama layanan, syarat, jam, kontak, tahun, angka.
- Bahasa ramah dan manusiawi; boleh sentuhan lokal secukupnya.
- Hindari kata generik: “solusi digital terpadu”, “elevate”, “seamless”, “next-gen”.
- Jangan pakai testimoni/logo fiktif.
- Foto asli + caption (lokasi, kegiatan, tahun).

---

## 10. Checklist Anti-Slop

- [ ] Tidak ada gradient ungu/indigo, blob, atau glassmorphism berlebihan.
- [ ] Tidak ada hero center + 3 kartu fitur identik.
- [ ] Tidak ada emoji sebagai ikon.
- [ ] Radius & shadow punya hierarki, tidak seragam.
- [ ] Palet & font khas; logo dihapus pun masih terasa “Wotgalih”.
- [ ] Ikon satu keluarga, stroke konsisten.
- [ ] Kontras AA, fokus terlihat, target 44px.
- [ ] Mobile 360px rapi, desktop lapang.
- [ ] Copy spesifik, bukan filler.
- [ ] Foto asli, bukan stok/ilustrasi generik.

---

## 11. Aturan shadcn/ui

- Gunakan **primitive** (dialog, select, table, tabs, form, sheet, command, dll).
- **Jangan** memakai block dashboard/landing template.
- Semua token shadcn di-override ke palet coastal; jangan biarkan default `zinc/stone`.
- Komponen yang sudah ada (`Button`, `Input`, `Badge`) dipertahankan API-nya.
- Import utility: `import { cn } from '@/lib/utils'`.
