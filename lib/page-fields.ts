export type PageFieldType = 'text' | 'textarea' | 'image';

export type PageFieldDef = {
  key: string;
  label: string;
  type: PageFieldType;
  help?: string;
  placeholder?: string;
  get: (html: string) => string;
  set: (html: string, value: string) => string;
};

export const escapeHtml = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function decodeText(html: string): string {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?(span|strong|em|b|i|small)[^>]*>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#038;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#8217;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/\s+/g, ' ')
    .trim();
}

function getByRegex(html: string, re: RegExp): string {
  const m = html.match(re);
  return m ? decodeText(m[1] ?? m[0]) : '';
}

function replaceElementInner(html: string, re: RegExp, inner: string): string {
  return html.replace(re, (match) => {
    const open = match.match(/^<[^>]+>/);
    const close = match.match(/<\/[^>]+>$/);
    if (!open || !close) return match;
    return open[0] + inner + close[0];
  });
}

function field(
  key: string,
  label: string,
  regex: RegExp,
  type: PageFieldType = 'text',
  opts: { help?: string; placeholder?: string; format?: (v: string) => string } = {}
): PageFieldDef {
  return {
    key,
    label,
    type,
    help: opts.help,
    placeholder: opts.placeholder,
    get: (html) => getByRegex(html, regex),
    set: (html, value) =>
      replaceElementInner(
        html,
        regex,
        opts.format ? opts.format(escapeHtml(value)) : escapeHtml(value)
      ),
  };
}

function fieldCustom(
  key: string,
  label: string,
  type: PageFieldType,
  get: (html: string) => string,
  set: (html: string, value: string) => string,
  opts: { help?: string; placeholder?: string } = {}
): PageFieldDef {
  return { key, label, type, help: opts.help, placeholder: opts.placeholder, get, set };
}

const MISI_BERSIH_RE = /<p>Menata Pemerintahan[\s\S]*?<\/p>/;
const MISI_SEJAHTERA_RE = /<ol><li>Meningkatkan[\s\S]*?<\/ol>/;
const MISI_AMAN_RE = /<p>Mewujudkan Kondisi[\s\S]*?<\/p>/;

export const PAGE_FIELDS: Record<string, PageFieldDef[]> = {
  home: [
    field(
      'hero_kicker',
      'Teks Pembuka Hero',
      /<span class="ng-hero-title-kicker">[\s\S]*?<\/span>/,
      'text'
    ),
    field(
      'hero_title',
      'Judul Utama Desa',
      /<span class="ng-hero-desa-name">[\s\S]*?<\/span>/,
      'text'
    ),
    field(
      'hero_desc',
      'Deskripsi Hero',
      /<p class="ng-hero-desc">[\s\S]*?<\/p>/,
      'textarea'
    ),
    fieldCustom(
      'hero_image',
      'Foto Latar Hero',
      'image',
      (html) => {
        const m = html.match(/<img\s+src="([^"]+)"[^>]*class="ng-hero-video ng-hero-photo"/);
        return m ? m[1] : '';
      },
      (html, value) =>
        html.replace(
          /(<img\s+src=")[^"]+("[^>]*class="ng-hero-video ng-hero-photo")/,
          `$1${escapeHtml(value)}$2`
        )
    ),
  ],

  'visi-misi-kepala-desa': [
    field(
      'judul_halaman',
      'Judul Halaman',
      /<h2[^>]*>Visi &amp; Misi Kepala Desa wotgalih<\/h2>/,
      'text'
    ),
    field(
      'nama_kepala_desa',
      'Nama Kepala Desa',
      /<h1[^>]*>Setiaman, NL\.P<\/h1>/,
      'text'
    ),
    field('masa_jabatan', 'Masa Jabatan', /<h3[^>]*>Masa Jabat 2019-2027<\/h3>/, 'text'),
    field(
      'visi',
      'Visi Kepala Desa',
      /<h2[^>]*>Dengan Iman dan Taqwa[\s\S]*?<\/h2>/,
      'textarea',
      { help: 'Tampil sebagai kalimat visi utama di halaman publik.' }
    ),
    field(
      'makna_berseka',
      'Makna BERSEKA',
      /<h2[^>]*><span[^>]*>BER<\/span>[\s\S]*?<\/h2>/,
      'textarea',
      { help: 'Penjabaran akronim BERSEKA.' }
    ),
    field('misi_bersih_judul', 'Judul Misi 1', /<h3[^>]*>\s*Bersih\s*<\/h3>/, 'text'),
    fieldCustom(
      'misi_bersih_deskripsi',
      'Deskripsi Misi 1 (Bersih)',
      'textarea',
      (html) => getByRegex(html, MISI_BERSIH_RE),
      (html, value) =>
        html.replace(MISI_BERSIH_RE, `<p>${escapeHtml(value).replace(/\n/g, '<br />')}</p>`)
    ),
    field('misi_sejahtera_judul', 'Judul Misi 2', /<h3[^>]*>\s*Sejahtera\s*<\/h3>/, 'text'),
    fieldCustom(
      'misi_sejahtera_deskripsi',
      'Poin Misi 2 (Sejahtera)',
      'textarea',
      (html) => {
        const m = html.match(MISI_SEJAHTERA_RE);
        if (!m) return '';
        return Array.from(m[0].matchAll(/<li>([\s\S]*?)<\/li>/g))
          .map((x) => decodeText(x[1]))
          .join('\n');
      },
      (html, value) => {
        const items = value
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => `<li>${escapeHtml(line)}</li>`)
          .join('');
        return html.replace(MISI_SEJAHTERA_RE, `<ol>${items}</ol>`);
      },
      { help: 'Satu poin per baris.' }
    ),
    field('misi_aman_judul', 'Judul Misi 3', /<h3[^>]*>\s*Aman dan Agamis\s*<\/h3>/, 'text'),
    fieldCustom(
      'misi_aman_deskripsi',
      'Deskripsi Misi 3 (Aman dan Agamis)',
      'textarea',
      (html) => getByRegex(html, MISI_AMAN_RE),
      (html, value) =>
        html.replace(MISI_AMAN_RE, `<p>${escapeHtml(value).replace(/\n/g, '<br />')}</p>`)
    ),
  ],

  'wilayah-desa': [
    field(
      'judul_halaman',
      'Judul Halaman',
      /<h1[^>]*>Wilayah Desa wotgalih<\/h1>/,
      'text'
    ),
    fieldCustom(
      'letak_geografis',
      'Letak Geografis',
      'textarea',
      (html) => getByRegex(html, /<p>Secara geografis Desa wotgalih[\s\S]*?<\/p>/),
      (html, value) =>
        html.replace(
          /<p>Secara geografis Desa wotgalih[\s\S]*?<\/p>/,
          `<p>${escapeHtml(value)}</p>`
        )
    ),
    fieldCustom(
      'batas_utara',
      'Batas Utara',
      'text',
      (html) => {
        const m = html.match(/<p>Sebelah utara[\s\S]*?<\/p>/);
        return m ? decodeText(m[0]).replace(/^Sebelah utara\s*:\s*/i, '') : '';
      },
      (html, value) =>
        html.replace(
          /<p>Sebelah utara[\s\S]*?<\/p>/,
          `<p>Sebelah utara &nbsp; : ${escapeHtml(value)}</p>`
        )
    ),
    fieldCustom(
      'batas_selatan',
      'Batas Selatan',
      'text',
      (html) => {
        const m = html.match(/<p>Sebelah Selatan[\s\S]*?<\/p>/);
        return m ? decodeText(m[0]).replace(/^Sebelah Selatan\s*:\s*/i, '') : '';
      },
      (html, value) =>
        html.replace(
          /<p>Sebelah Selatan[\s\S]*?<\/p>/,
          `<p>Sebelah Selatan : ${escapeHtml(value)}</p>`
        )
    ),
    fieldCustom(
      'batas_timur',
      'Batas Timur',
      'text',
      (html) => {
        const m = html.match(/<p>Sebelah Timur[\s\S]*?<\/p>/);
        return m ? decodeText(m[0]).replace(/^Sebelah Timur\s*:\s*/i, '') : '';
      },
      (html, value) =>
        html.replace(
          /<p>Sebelah Timur[\s\S]*?<\/p>/,
          `<p>Sebelah Timur &nbsp; : ${escapeHtml(value)}</p>`
        )
    ),
    fieldCustom(
      'batas_barat',
      'Batas Barat',
      'text',
      (html) => {
        const m = html.match(/<p>Sebelah Barat[\s\S]*?<\/p>/);
        return m ? decodeText(m[0]).replace(/^Sebelah Barat\s*:\s*/i, '') : '';
      },
      (html, value) =>
        html.replace(
          /<p>Sebelah Barat[\s\S]*?<\/p>/,
          `<p>Sebelah Barat &nbsp; : ${escapeHtml(value)}</p>`
        )
    ),
    ...['Cipariuk', 'Cilengkong', 'Warung Buah', 'Cikapundung'].flatMap((name, idx) => {
      const n = idx + 1;
      const nameRe = new RegExp(
        `<h3 class="elementor-icon-box-title">\\s*<span\\s*>\\s*Dusun ${name}\\s*<\\/span>\\s*<\\/h3>`
      );
      return [
        field(
          `dusun_${n}_nama`,
          `Nama Dusun ${n}`,
          nameRe,
          'text',
          { format: (v) => `<span> ${v} </span>` }
        ),
        fieldCustom(
          `dusun_${n}_keterangan`,
          `Keterangan Dusun ${n}`,
          'text',
          (html) => {
            const i = html.search(nameRe);
            if (i < 0) return '';
            const seg = html.slice(i, i + 600);
            const m = seg.match(/<p class="elementor-icon-box-description">([\s\S]*?)<\/p>/);
            return m ? decodeText(m[1]) : '';
          },
          (html, value) => {
            const i = html.search(nameRe);
            if (i < 0) return html;
            const seg = html.slice(i, i + 600);
            const replaced = seg.replace(
              /<p class="elementor-icon-box-description">[\s\S]*?<\/p>/,
              `<p class="elementor-icon-box-description">${escapeHtml(value)}</p>`
            );
            return html.slice(0, i) + replaced + html.slice(i + 600);
          }
        ),
      ];
    }),
  ],

  'peta-spasial': [
    field('judul_halaman', 'Judul Halaman', /<h1>Peta Spasial Desa<\/h1>/, 'text'),
    field(
      'deskripsi',
      'Deskripsi Halaman',
      /<p class="pds-lead">[\s\S]*?<\/p>/,
      'textarea'
    ),
    field(
      'judul_peta',
      'Judul Peta Interaktif',
      /<h2>Peta interaktif Desa wotgalih<\/h2>/,
      'text'
    ),
    field(
      'deskripsi_peta',
      'Petunjuk Peta',
      /<p>Klik layer bidang[\s\S]*?<\/p>/,
      'textarea',
      { format: (v) => v }
    ),
    field(
      'catatan',
      'Catatan Kaki',
      /<p class="pds-note">[\s\S]*?<\/p>/,
      'textarea'
    ),
  ],

  'struktur-organisasi': [
    field(
      'judul_halaman',
      'Judul Halaman',
      /<h1[^>]*>Struktur Organisasi dan Tata Kerja Pemerintah Desa wotgalih<\/h1>/,
      'text'
    ),
    fieldCustom(
      'deskripsi',
      'Deskripsi Halaman',
      'textarea',
      (html) => getByRegex(html, /<p>Menciptakan Kerangka Kerja[\s\S]*?<\/p>/),
      (html, value) =>
        html.replace(
          /<p>Menciptakan Kerangka Kerja[\s\S]*?<\/p>/,
          `<p>${escapeHtml(value).replace(/\n/g, '<br />')}</p>`
        )
    ),
  ],

  'statistik-keuangan': [
    field(
      'judul_halaman',
      'Judul Halaman',
      /<h1 class="jdih-featured-title">[\s\S]*?<\/h1>/,
      'text'
    ),
    field(
      'deskripsi',
      'Deskripsi Halaman',
      /<p class="jdih-featured-sub-title-p">[\s\S]*?<\/p>/,
      'textarea'
    ),
  ],

  'statistik-penduduk': [
    field(
      'judul_halaman',
      'Judul Halaman',
      /<h1>Potret Penduduk[\s\S]*?<\/h1>/,
      'text'
    ),
    field(
      'deskripsi',
      'Deskripsi Halaman',
      /<p class="sp-hero-copy">[\s\S]*?<\/p>/,
      'textarea'
    ),
    fieldCustom(
      'terakhir_diperbarui',
      'Keterangan Terakhir Diperbarui',
      'text',
      (html) => {
        const m = html.match(/Diperbarui ([^<]+)/);
        return m ? decodeText(m[1]) : '';
      },
      (html, value) =>
        html.replace(/(<span><span class="material-symbols-outlined">schedule<\/span>\s*)Diperbarui [^<]+/, `$1Diperbarui ${escapeHtml(value)}`)
    ),
    fieldCustom(
      'sumber_data',
      'Sumber Data',
      'text',
      (html) => {
        const m = html.match(/Sumber: ([^<]+)/);
        return m ? decodeText(m[1]) : '';
      },
      (html, value) =>
        html.replace(/(<span><span class="material-symbols-outlined">database<\/span>\s*)Sumber: [^<]+/, `$1Sumber: ${escapeHtml(value)}`)
    ),
    fieldCustom(
      'total_penduduk',
      'Total Penduduk Aktif (Jiwa)',
      'text',
      (html) => {
        const m = html.match(/<div class="sp-total-number">([^<]+)<\/div>/);
        return m ? decodeText(m[1]).replace(/\./g, '') : '';
      },
      (html, value) => {
        const num = Number(String(value).replace(/\D/g, '')) || 0;
        const formatted = num.toLocaleString('id-ID');
        return html
          .replace(/(<div class="sp-total-number">)[^<]+(<\/div>)/, `$1${formatted}$2`)
          .replace(/(<div class="sp-gender-native-center"><strong>)[^<]+(<\/strong>)/, `$1${formatted}$2`)
          .replace(/("population":)\d+/, `$1${num}`);
      }
    ),
    fieldCustom(
      'jumlah_kk',
      'Jumlah Kepala Keluarga (KK)',
      'text',
      (html) => {
        const m = html.match(/Kepala keluarga<\/div><div class="sp-kpi-number">([^<]+)<\/div>/);
        return m ? decodeText(m[1]).replace(/\./g, '') : '';
      },
      (html, value) => {
        const num = Number(String(value).replace(/\D/g, '')) || 0;
        const formatted = num.toLocaleString('id-ID');
        return html
          .replace(/(Kepala keluarga<\/div><div class="sp-kpi-number">)[^<]+(<\/div>)/, `$1${formatted}$2`)
          .replace(/("households":)\d+/, `$1${num}`);
      }
    ),
    fieldCustom(
      'laki_laki',
      'Jumlah Laki-laki (Jiwa)',
      'text',
      (html) => {
        const m = html.match(/Laki-laki<\/div><div class="sp-kpi-number">([^<]+)<\/div>/);
        return m ? decodeText(m[1]).replace(/\./g, '') : '';
      },
      (html, value) => {
        const num = Number(String(value).replace(/\D/g, '')) || 0;
        const formatted = num.toLocaleString('id-ID');
        return html
          .replace(/(Laki-laki<\/div><div class="sp-kpi-number">)[^<]+(<\/div>)/, `$1${formatted}$2`)
          .replace(/("male":)\d+/, `$1${num}`);
      }
    ),
    fieldCustom(
      'perempuan',
      'Jumlah Perempuan (Jiwa)',
      'text',
      (html) => {
        const m = html.match(/Perempuan<\/div><div class="sp-kpi-number">([^<]+)<\/div>/);
        return m ? decodeText(m[1]).replace(/\./g, '') : '';
      },
      (html, value) => {
        const num = Number(String(value).replace(/\D/g, '')) || 0;
        const formatted = num.toLocaleString('id-ID');
        return html
          .replace(/(Perempuan<\/div><div class="sp-kpi-number">)[^<]+(<\/div>)/, `$1${formatted}$2`)
          .replace(/("female":)\d+/, `$1${num}`);
      }
    ),
    fieldCustom(
      'wajib_pilih',
      'Jumlah Wajib Pilih >17 Tahun (Jiwa)',
      'text',
      (html) => {
        const m = html.match(/Wajib pilih<\/div><div class="sp-kpi-number">([^<]+)<\/div>/);
        return m ? decodeText(m[1]).replace(/\./g, '') : '';
      },
      (html, value) => {
        const num = Number(String(value).replace(/\D/g, '')) || 0;
        const formatted = num.toLocaleString('id-ID');
        return html
          .replace(/(Wajib pilih<\/div><div class="sp-kpi-number">)[^<]+(<\/div>)/, `$1${formatted}$2`)
          .replace(/("eligible_voters":)\d+/, `$1${num}`);
      }
    ),
  ],
};

export type PageFieldPublic = {
  key: string;
  label: string;
  type: PageFieldType;
  help?: string;
  placeholder?: string;
};

export function getPageFields(slug: string): PageFieldDef[] {
  return PAGE_FIELDS[slug] || [];
}

export function getPageFieldDefsPublic(slug: string): PageFieldPublic[] {
  return getPageFields(slug).map(({ key, label, type, help, placeholder }) => ({
    key,
    label,
    type,
    help,
    placeholder,
  }));
}

export function extractPageFields(slug: string, html: string): Record<string, string> {
  const values: Record<string, string> = {};
  for (const f of getPageFields(slug)) values[f.key] = f.get(html);
  return values;
}

export function applyPageFields(
  slug: string,
  baseHtml: string,
  values: Record<string, string>
): string {
  let html = baseHtml;
  for (const f of getPageFields(slug)) {
    if (values[f.key] !== undefined) {
      const next = f.set(html, values[f.key]);
      if (next) html = next;
    }
  }
  return html;
}
