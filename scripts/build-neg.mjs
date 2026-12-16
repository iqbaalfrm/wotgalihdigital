import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PAGES_DIR = path.join(__dirname, '.neg-ref/pages');
const CSS_SRC = path.join(__dirname, '.neg-ref/css');
const OUT_CSS = path.join(ROOT, 'public/neg/css');
const OUT_ASSETS = path.join(ROOT, 'public/neg/assets');
const NEG = 'https://wotgalih.id';

fs.mkdirSync(OUT_CSS, { recursive: true });
fs.mkdirSync(OUT_ASSETS, { recursive: true });

const assetMap = new Map(); // original absolute url -> local web path
const pageCssPool = new Map(); // original abs url -> local web path

function hash(s) {
  return crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
}

function cleanName(u) {
  try {
    const url = new URL(u);
    let base = path.posix.basename(decodeURIComponent(url.pathname)) || 'file';
    base = base.replace(/[^a-zA-Z0-9._-]/g, '_');
    return base;
  } catch {
    return 'file';
  }
}

async function download(url, dest, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36',
          Referer: NEG + '/',
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      return buf.length;
    } catch (e) {
      if (i === retries) {
        console.warn('  FAIL', url, e.message);
        return 0;
      }
      await new Promise((r) => setTimeout(r, 400));
    }
  }
}

async function localizeAsset(absUrl) {
  if (!absUrl || absUrl.startsWith('data:') || absUrl.startsWith('#')) return absUrl;
  let u;
  try {
    u = new URL(absUrl, NEG + '/');
  } catch {
    return absUrl;
  }
  u.protocol = 'https:';
  const key = u.href;
  if (assetMap.has(key)) return assetMap.get(key);
  const h = hash(key);
  const name = cleanName(key);
  const localWeb = `/neg/assets/${h}/${name}`;
  assetMap.set(key, localWeb);
  const dest = path.join(OUT_ASSETS, h, name);
  if (!fs.existsSync(dest)) {
    await download(key, dest);
  }
  return localWeb;
}

// -------- CSS handling --------
const cssFiles = {
  'main.css': 'main.css',
  'style-core.css': 'style-core.css',
  'style-neg.css': 'style-neg.css',
  'citizen.css': 'citizen.css',
  'wotgalih-redesign.css': 'wotgalih-redesign.css',
  'magnific-popup.min.css': 'magnific-popup.min.css',
  'demil-citizen.webflow.css': 'demil-citizen.webflow.css',
  'wotgalih.webflow.css': 'wotgalih.webflow.css',
  'public-chat.css': 'public-chat.css',
  'blog-search.css': 'blog-search.css',
  'font-awesome.min.css': 'font-awesome.min.css',
};

async function processCssFile(srcFile, outName) {
  let css = fs.readFileSync(path.join(CSS_SRC, srcFile), 'utf8');
  const urls = [...css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)].map((m) => m[2].trim());
  const uniq = [...new Set(urls)];
  for (let raw of uniq) {
    if (raw.startsWith('data:') || raw.startsWith('#')) continue;
    raw = raw.trim();
    let abs;
    if (/^https?:\/\//.test(raw)) abs = raw;
    else if (raw.startsWith('//')) abs = 'https:' + raw;
    else if (raw.startsWith('/')) abs = NEG + raw;
    else if (srcFile === 'font-awesome.min.css')
      abs = `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/${raw}`;
    else abs = `${NEG}/DesaMilenial-Template/DemilThemeCore/Theme_wotgalih/assets/css/${raw}`;
    let local;
    try {
      local = await localizeAsset(abs);
    } catch {
      continue;
    }
    css = css.split(`url(${raw})`).join(`url(${local})`);
    css = css.split(`url('${raw}')`).join(`url('${local}')`);
    css = css.split(`url("${raw}")`).join(`url("${local}")`);
  }
  fs.writeFileSync(path.join(OUT_CSS, outName), css);
  console.log('CSS', outName, css.length);
}

for (const [src, out] of Object.entries(cssFiles)) {
  await processCssFile(src, out);
}

// Alias 'Quicksand' family (reference CSS uses this exact family name) to local Fontsource variable font
fs.appendFileSync(
  path.join(OUT_CSS, 'main.css'),
  `\n/* local font alias: map reference family name to bundled variable font */\n@font-face{font-family:'Quicksand';font-style:normal;font-weight:300 700;font-display:swap;src:local('Quicksand Variable'),local('Quicksand')}\n`
);

// -------- HTML helpers --------
function decodeCfEmail(hex) {
  try {
    const key = parseInt(hex.slice(0, 2), 16);
    let out = '';
    for (let i = 2; i < hex.length; i += 2) {
      out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
    }
    return out;
  } catch {
    return '';
  }
}

const EMAIL = 'pemdes@wotgalih.id';

function rewriteHtml(html) {
  let out = html;
  out = out.replace(
    /<a[^>]*class="__cf_email__"[^>]*data-cfemail="([0-9a-fA-F]+)"[^>]*>[\s\S]*?<\/a>/g,
    (_m, hex) => {
      const email = decodeCfEmail(hex) || EMAIL;
      return `<a href="mailto:${email}">${email}</a>`;
    }
  );
  out = out.replace(/https?:\/\/wotgalih\.id(?::\d+)?(\/[^\s"'<>#]*)?/g, (m, p) => {
    const pathPart = (p || '/').replace(/\/{2,}/g, '/');
    if (/^\/(DesaMilenial-Template|DesaMilenial-Uploads|cms|home)\//.test(pathPart)) return m;
    return pathPart;
  });
  out = out.replace(/href="(infografis-apbdes-2026|apbdes2025)"/g, 'href="/$1"');
  return out;
}

async function localizeHtmlAssets(html) {
  const refs = new Set();
  for (const m of html.matchAll(/(?:src|poster|data-notification-url|data-src)=["']([^"']+)["']/g)) {
    refs.add(m[1]);
  }
  for (const m of html.matchAll(/srcset=["']([^"']+)["']/g)) {
    for (const part of m[1].split(',')) {
      const u = part.trim().split(/\s+/)[0];
      if (u) refs.add(u);
    }
  }
  for (const m of html.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    refs.add(m[1].trim());
  }
  const map = new Map();
  for (const raw of refs) {
    if (
      !raw ||
      raw.startsWith('data:') ||
      raw.startsWith('#') ||
      raw.startsWith('mailto:') ||
      raw.startsWith('tel:')
    )
      continue;
    const looksAsset =
      /^https?:\/\//.test(raw) ||
      raw.startsWith('//') ||
      /^\/(DesaMilenial-Template|DesaMilenial-Uploads|cms|home)\//.test(raw);
    if (!looksAsset) continue;
    let abs = raw;
    if (abs.startsWith('//')) abs = 'https:' + abs;
    else if (abs.startsWith('/')) abs = NEG + abs;
    const pathOnly = abs.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
    const hasExt = /\.[a-zA-Z0-9]{2,5}$/.test(pathOnly);
    if (!hasExt && !/\/(DesaMilenial-Uploads|cms\/resources\/uploads|upload)/.test(pathOnly)) continue;
    try {
      const local = await localizeAsset(abs);
      map.set(raw, local);
    } catch {
      /* noop */
    }
  }
  for (const [raw, local] of map) {
    // replace everywhere (attributes, srcset lists, inline styles)
    html = html.split(raw).join(local);
  }
  return html;
}

// -------- process pages --------
const pageFiles = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith('.html')).sort();
const pagesData = {};
const searchIndex = [];

const GLOBAL_CSS_NAMES = new Set([
  'main.css',
  'style-core.css',
  'style-neg.css',
  'citizen.css',
  'wotgalih-redesign.css',
  'magnific-popup.min.css',
  'demil-citizen.webflow.css',
  'public-chat.css',
]);

function knownCssFor(url) {
  if (/DemilThemeCore\/Theme_wotgalih\/\/?assets\/css\/main\.css/.test(url)) return '/neg/css/main.css';
  if (/DemilThemeCore\/assets\/css\/style\.css/.test(url)) return '/neg/css/style-core.css';
  if (/DemilThemeCore\/Theme_wotgalih\/\/?assets\/css\/style\.css/.test(url)) return '/neg/css/style-neg.css';
  if (/\/home\/ccs\/citizen\.css/.test(url)) return '/neg/css/citizen.css';
  if (/wotgalih-redesign\.css/.test(url)) return '/neg/css/wotgalih-redesign.css';
  if (/magnific-popup\.min\.css/.test(url)) return '/neg/css/magnific-popup.min.css';
  if (/demil-citizen\.webflow\.shared/.test(url)) return '/neg/css/demil-citizen.webflow.css';
  if (/wotgalih\.webflow\.shared/.test(url)) return '/neg/css/wotgalih.webflow.css';
  if (/public-chat\.css/.test(url)) return '/neg/css/public-chat.css';
  if (/blog-search\.css/.test(url)) return '/neg/css/blog-search.css';
  if (/font-awesome\/4\.7\.0\/css\/font-awesome\.min\.css/.test(url)) return '/neg/css/font-awesome.min.css';
  return null;
}

async function getPageCss(url) {
  const known = knownCssFor(url);
  if (known) return known;
  if (pageCssPool.has(url)) return pageCssPool.get(url);
  if (url.startsWith('https://fonts.googleapis.com')) return url;
  let abs = url;
  if (abs.startsWith('//')) abs = 'https:' + abs;
  const h = hash(abs);
  const name = cleanName(abs);
  const web = `/neg/css/${h}-${name}`;
  pageCssPool.set(url, web);
  const dest = path.join(OUT_CSS, `${h}-${name}`);
  if (!fs.existsSync(dest)) {
    await download(abs, dest);
    let css = fs.readFileSync(dest, 'utf8');
    const urls = [...css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)].map((m) => m[2].trim());
    for (const raw of new Set(urls)) {
      if (raw.startsWith('data:') || raw.startsWith('#')) continue;
      let a;
      try {
        a = new URL(raw, abs).href;
      } catch {
        continue;
      }
      if (!/^https?:/.test(a)) continue;
      const local = await localizeAsset(a);
      css = css.split(`url(${raw})`).join(`url(${local})`);
      css = css.split(`url('${raw}')`).join(`url('${local}')`);
      css = css.split(`url("${raw}")`).join(`url("${local}")`);
    }
    fs.writeFileSync(dest, css);
  }
  return web;
}

const summary = [];
for (const file of pageFiles) {
  const raw = fs.readFileSync(path.join(PAGES_DIR, file), 'utf8');
  const key = file === 'home.html' ? '' : file.replace(/\.html$/, '').replace(/__/g, '/');

  const title = ((raw.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || '').trim();
  const desc = (
    (raw.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/) || [])[1] || ''
  ).trim();
  const bodyClassMatch = raw.match(/<body[^>]*class=["']([^"']*)["']/);
  const bodyClass = bodyClassMatch ? bodyClassMatch[1] : 'ng-inner-page';

  const head = raw.slice(0, raw.indexOf('</head>'));
  const headLinks = [...head.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*>/g)].map((m) => m[0]);
  const extraCss = [];
  for (const tag of headLinks) {
    const href = (tag.match(/href=["']([^"']+)["']/) || [])[1];
    if (!href) continue;
    if (href.includes('link.synegare.com')) {
      try {
        const b64 = new URL(href).searchParams.get('src_b64');
        const decoded = Buffer.from(b64, 'base64').toString('utf8');
        const known = knownCssFor(decoded);
        if (known) continue;
        const local = await getPageCss(decoded);
        if (!extraCss.includes(local)) extraCss.push(local);
      } catch {
        /* noop */
      }
      continue;
    }
    if (href.includes('fonts.googleapis.com')) continue;
    const known = knownCssFor(href);
    if (known) {
      if (!GLOBAL_CSS_NAMES.has(known.split('/').pop()) && !extraCss.includes(known)) {
        extraCss.push(known);
      }
      continue;
    }
    if (href.startsWith('data:')) continue;
    const local = await getPageCss(href);
    if (local.startsWith('/neg/css/') && !extraCss.includes(local)) extraCss.push(local);
  }

  const headerEnd = raw.indexOf('</header>');
  let contentStart = headerEnd + 9;
  const marker = raw.indexOf('function updateDesktopHeaderState', contentStart);
  if (marker > 0) {
    const scriptEnd = raw.indexOf('</script>', marker);
    if (scriptEnd > 0) contentStart = scriptEnd + 9;
  }
  const footerStart = raw.indexOf('<footer', contentStart);
  if (headerEnd < 0 || footerStart < 0) {
    console.log('SKIP boundary', file);
    continue;
  }
  let content = raw.slice(contentStart, footerStart);

  content = content.replace(/<script[^>]*>[\s\S]*?function updateDesktopHeaderState[\s\S]*?<\/script>/g, (m) =>
    m.includes('openMobileNav') ? '' : m
  );

  content = rewriteHtml(content);

  // rewrite/link stylesheet tags that live inside the content region
  const linkTags = [...content.matchAll(/<link\b[^>]*>/gi)];
  for (const m of linkTags) {
    const tag = m[0];
    if (!/rel=["']stylesheet["']/i.test(tag)) continue;
    const href = (tag.match(/href=["']([^"']+)["']/i) || [])[1];
    if (!href) continue;
    if (href.includes('fonts.googleapis.com')) continue;
    let hrefAbs = href;
    if (hrefAbs.startsWith('//')) hrefAbs = 'https:' + hrefAbs;
    else if (hrefAbs.startsWith('/cms/') || hrefAbs.startsWith('/DesaMilenial')) hrefAbs = NEG + hrefAbs;
    let local = knownCssFor(hrefAbs) || (await getPageCss(hrefAbs));
    if (local && local !== href) {
      const newTag = tag.replace(href, local);
      content = content.replace(tag, newTag);
    }
  }

  content = await localizeHtmlAssets(content);

  for (const href of extraCss.reverse()) {
    content = `<link rel="stylesheet" href="${href}" />\n` + content;
  }

  const keyOut = key || 'home';
  pagesData[keyOut] = { title, desc, bodyClass, content };

  const h1 = content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  const text = h1 ? h1[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : title;
  searchIndex.push({ title: text || title, url: key ? '/' + key : '/', kind: 'Halaman' });
  summary.push([file, content.length, extraCss.length]);
}

const newsList = pagesData['berita/semua']?.content || '';
for (const m of newsList.matchAll(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/g)) {
  const href = m[1];
  const cls = m[0].slice(0, 400);
  if (!/main-blog|news|blog-card|berita/i.test(cls)) continue;
  const h = m[2].match(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/);
  if (h) {
    const t = h[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (t && t.length > 12) searchIndex.push({ title: t, url: href, kind: 'Berita' });
  }
}

fs.writeFileSync(path.join(ROOT, 'lib/neg-pages.json'), JSON.stringify(pagesData));
fs.writeFileSync(path.join(ROOT, 'public/neg/search-index.json'), JSON.stringify(searchIndex));
fs.writeFileSync(
  path.join(ROOT, 'lib/neg-pages-meta.json'),
  JSON.stringify(
    { builtAt: new Date().toISOString(), pages: Object.keys(pagesData).length, assets: assetMap.size },
    null,
    2
  )
);

console.log('\nDONE pages:', Object.keys(pagesData).length, 'assets:', assetMap.size, 'pageCss:', pageCssPool.size);
for (const [f, len, css] of summary) console.log(f.padEnd(70), len, 'css', css);
