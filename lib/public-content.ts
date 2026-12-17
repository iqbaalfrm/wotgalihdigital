import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-query';

export type BeritaPublic = {
  id: string;
  slug: string;
  judul: string;
  ringkasan: string;
  konten: string;
  kategori: string;
  penulis: string;
  gambarUrl: string | null;
  publishedAt: Date | null;
  createdAt: Date;
};

const FALLBACK_IMAGES = [
  '/neg/theme/berita/01-musrenbangdes.webp',
  '/neg/theme/berita/02-wotgalih-hero.webp',
  '/neg/theme/berita/03-baldes.webp',
  '/neg/theme/berita/04-umkm.jpg',
  '/neg/theme/berita/05-beras.jpg',
  '/neg/theme/berita/06-pelayanan.webp',
];

const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export function beritaImage(b: Pick<BeritaPublic, 'gambarUrl'>, index = 0): string {
  const url = (b.gambarUrl || '').trim();
  if (url) return url;
  return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
}

export async function getPublishedBerita(take = 50): Promise<BeritaPublic[]> {
  return safeQuery(
    prisma.berita.findMany({
      where: { status: 'published' },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take,
    }) as Promise<BeritaPublic[]>,
    [],
    'public-berita'
  );
}

export async function getBeritaBySlug(slug: string): Promise<BeritaPublic | null> {
  return safeQuery(
    prisma.berita.findFirst({
      where: { slug, status: 'published' },
    }) as Promise<BeritaPublic | null>,
    null,
    'public-berita-detail'
  );
}

function formatDateParts(date: Date | null, fallback: Date) {
  const d = date || fallback;
  const long = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  })
    .format(d)
    .replace(/\./g, ':') + ' WIB';
  const short = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  })
    .format(d)
    .replace(/\./g, ':') + ' WIB';
  return { long, short };
}

export function removeBalanced(html: string, startIdx: number, tag: string) {
  const re = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
  re.lastIndex = startIdx;
  let depth = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('</')) depth--;
    else if (!m[0].endsWith('/>')) depth++;
    if (depth === 0) return { start: startIdx, end: re.lastIndex };
  }
  throw new Error('unbalanced ' + tag);
}

export function replaceInner(html: string, token: string, tag: string, inner: string): string {
  const i = html.indexOf(token);
  if (i < 0) return html;
  const { end } = removeBalanced(html, i, tag);
  const openEnd = html.indexOf('>', i) + 1;
  return html.slice(0, openEnd) + '\n' + inner + '\n' + html.slice(end - `</${tag}>`.length);
}

/** Ganti blok berita di homepage dengan berita dari database. */
export function applyBeritaToHome(html: string, berita: BeritaPublic[]): string {
  if (berita.length === 0) return html;
  const items = berita.slice(0, 6);
  const lead = items[0];
  const leadDate = formatDateParts(lead.publishedAt, lead.createdAt);
  const leadHtml = `<a href="/berita/${lead.slug}" class="ng-news-lead">
                    <img src="${esc(beritaImage(lead, 0))}" loading="lazy" alt="${esc(lead.judul)}" class="ng-news-lead-img" />
                    <div class="ng-news-lead-scrim"></div>
                    <div class="ng-news-lead-body">
                        <span class="ng-news-cat-label">${esc(lead.kategori)}</span>
                        <h3 class="ng-news-lead-title">${esc(lead.judul)}</h3>
                        <div class="ng-news-meta">
                            <span class="ng-news-meta-item ng-num">${esc(leadDate.long)}</span>
                            <span>&bull;</span>
                            <span class="ng-news-meta-item">${esc(lead.penulis)}</span>
                        </div>
                    </div>
                </a>`;
  const sideHtml = items
    .slice(1, 3)
    .map((n, i) => {
      const dt = formatDateParts(n.publishedAt, n.createdAt);
      return `<a href="/berita/${n.slug}" class="ng-news-side-card">
                        <div class="ng-news-side-thumb">
                            <img src="${esc(beritaImage(n, i + 1))}" loading="lazy" alt="${esc(n.judul)}" />
                        </div>
                        <div class="ng-news-side-body">
                            <div>
                                <span class="ng-news-cat-inline">${esc(n.kategori)}</span>
                                <h3 class="ng-news-card-title">${esc(n.judul)}</h3>
                            </div>
                            <div class="ng-news-meta ng-news-meta--dark">
                                <span class="ng-news-meta-item ng-num">${esc(dt.short)}</span>
                                <span>&bull;</span>
                                <span class="ng-news-meta-item">${esc(n.penulis)}</span>
                            </div>
                        </div>
                    </a>`;
    })
    .join('\n');
  let out = replaceInner(
    html,
    '<div class="ng-news-bento ng-reveal">',
    'div',
    `${leadHtml}\n                <div class="ng-news-side">\n${sideHtml}\n                </div>`
  );
  const gridHtml = items
    .slice(3, 6)
    .map((n, i) => {
      const dt = formatDateParts(n.publishedAt, n.createdAt);
      return `<a href="/berita/${n.slug}" class="ng-news-grid-card">
                    <div class="ng-news-grid-thumb">
                        <img src="${esc(beritaImage(n, i + 3))}" loading="lazy" alt="${esc(n.judul)}" />
                    </div>
                    <div class="ng-news-grid-body">
                        <div>
                            <span class="ng-news-cat-inline">${esc(n.kategori)}</span>
                            <h3 class="ng-news-card-title">${esc(n.judul)}</h3>
                            <div class="ng-news-meta ng-news-meta--dark" style="margin-top: 10px;">
                                <span class="ng-news-meta-item ng-num">${esc(dt.short)}</span>
                                <span>&bull;</span>
                                <span class="ng-news-meta-item">${esc(n.penulis)}</span>
                            </div>
                        </div>
                        <span class="ng-news-readmore">
                            Baca selengkapnya
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                        </span>
                    </div>
                </a>`;
    })
    .join('\n');
  out = replaceInner(out, '<div class="ng-news-grid ng-reveal">', 'div', gridHtml);
  return out;
}

/** Ganti daftar berita di halaman /berita dengan berita dari database. */
export function applyBeritaToListing(html: string, berita: BeritaPublic[]): string {
  if (berita.length === 0) return html;
  const cards = berita
    .slice(0, 12)
    .map((n, i) => {
      const img = beritaImage(n, i);
      return `<a href="/berita/${n.slug}" class="news-list-1 news-list-bg-${i + 1}">
            <div class="news-entity"><h3 class="news-heading-sidebar">${esc(n.judul)}</h3></div>
            <div class="news-cat-float-sidebar"><div>${esc(n.kategori)}</div></div>
        </a>
        <style type="text/css">
            .news-list-bg-${i + 1}{
                background-image: -webkit-gradient(linear, left bottom, left top, from(rgba(0, 0, 0, 0.9)), to(transparent)), url("${esc(img)}");
                background-image: linear-gradient(0deg, rgba(0, 0, 0, 0.9), transparent), url("${esc(img)}");
            }
        </style>`;
    })
    .join('\n');
  return replaceInner(
    html,
    '<div class="list-news-1" id="newsList" aria-live="polite">',
    'div',
    cards
  );
}

/** Bangun HTML halaman detail berita bergaya clone dari template statis. */
export function buildBeritaDetailHtml(
  template: string,
  berita: BeritaPublic,
  others: BeritaPublic[]
): string {
  let c = template;
  const dt = formatDateParts(berita.publishedAt, berita.createdAt);
  const img = beritaImage(berita, 0);

  c = c.replace(
    /(<div class="main-blog-category-box">\s*)<a href="[^"]+" class="main-blog-category-list">[^<]+<\/a>/,
    `$1<a href="/berita/semua" class="main-blog-category-list">${esc(berita.kategori)}</a>`
  );
  c = c.replace(
    /<h1 class="main-blog-header-title">[\s\S]*?<\/h1>/,
    `<h1 class="main-blog-header-title">${esc(berita.judul)}</h1>`
  );
  c = c.replace(/Ditulis oleh <strong>[^<]+<\/strong>/g, `Ditulis oleh <strong>${esc(berita.penulis)}</strong>`);
  c = c.replace(/<div class="main-blog-small-author-jabatan">[^<]*<\/div>/, '<div class="main-blog-small-author-jabatan">Redaksi Desa</div>');
  c = c.replace(/Redaksi Desa Wotgalih/g, 'Redaksi Desa');
  c = c.replace(/(<img src=")[^"]+(" alt="" class="main-blog-header-featured-image")/, `$1${esc(img)}$2`);

  const paragraphs = berita.konten
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br />')}</p>`)
    .join('\n');
  const body = `<h1>${esc(berita.judul)}</h1>\n${paragraphs}\n<p><img style="max-width: 100%;" src="${esc(img)}" alt="${esc(berita.judul)}" width="100%"></p>`;
  c = c.replace(
    /(<div class="blog-post">)[\s\S]*?(<\/div>\s*\n\s*<!-- Post Meta -->)/,
    `$1\n                    ${body}\n                $2`
  );
  c = c.replace(
    /(<div class="main-blog-meta-title">Dipublikasi pada<\/div>\s*<div class="blog-meta-item">)[^<]*(<\/div>)/,
    `$1${esc(dt.long)}$2`
  );

  const sideItems = others.filter((x) => x.slug !== berita.slug).slice(0, 5);
  const side = sideItems
    .map(
      (x, i) =>
        `<a href="/berita/${x.slug}"><div class="news-list-sidebar news-sidebar-bg-${i + 1}">
                            <div class="news-entity"><h3 class="news-heading-sidebar">${esc(x.judul)}</h3></div>
                            <div class="news-cat-float-sidebar"><div>${esc(x.kategori)}</div></div>
                        </div></a>
                        <style type="text/css">
                            .news-sidebar-bg-${i + 1}{
                                background-image: -webkit-gradient(linear, left bottom, left top, from(rgba(0, 0, 0, 0.9)), to(transparent)), url("${esc(beritaImage(x, i))}");
                                background-image: linear-gradient(0deg, rgba(0, 0, 0, 0.9), transparent), url("${esc(beritaImage(x, i))}");
                            }
                        </style>`
    )
    .join('\n');
  c = c.replace(
    /(<!-- Latest News -->)[\s\S]*?(<!-- End Latest News -->)/,
    `$1\n<div class="list-news-sidebar">\n${side}\n</div>\n$2`
  );

  return c;
}

export { formatDateParts, esc as escapeHtml };

export type PerangkatPublic = {
  id: string;
  nama: string;
  jabatan: string;
  fotoUrl: string | null;
  urutan: number;
  aktif: boolean;
};

export async function getPerangkatDesa(): Promise<PerangkatPublic[]> {
  return safeQuery(
    prisma.perangkatDesa.findMany({
      where: { aktif: true },
      orderBy: [{ urutan: 'asc' }, { createdAt: 'asc' }],
    }) as Promise<PerangkatPublic[]>,
    [],
    'public-perangkat-desa'
  );
}

export function applyPerangkatToHome(html: string, staff: PerangkatPublic[]): string {
  if (staff.length === 0) return html;
  const inner = staff
    .map((person, i) => {
      const photo =
        (person.fotoUrl || '').trim() ||
        `/neg/theme/avatar/aparatur-${(i % 8) + 1}.svg`;
      return `<div class="list-team team-status-storing" data-staffID="${i + 1}">
                    <div class="circle-team">
                        <img
                            src="${esc(photo)}"
                            loading="lazy"
                            alt="${esc(person.nama)}"
                            class="team-pic"
                        />
                        <div class="team-circle-stats" id="staff-status-desktop-${i + 1}"></div>
                    </div>
                    <div class="list-team-name">${esc(person.nama)}</div>
                    <p class="team-p">${esc(person.jabatan)}</p>
                </div>`;
    })
    .join('\n');
  return replaceInner(
    html,
    '<div class="ng-team-track ng-reveal" id="ngTeamTrack"',
    'div',
    inner
  );
}
