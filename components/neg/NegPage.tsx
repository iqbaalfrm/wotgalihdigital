'use client';

import React, { useEffect, useMemo, useRef } from 'react';

declare global {
  interface Window {
    jQuery?: unknown;
    $?: unknown;
  }
}

const loadedScripts = new Set<string>();
let jqueryPromise: Promise<void> | null = null;

function loadJQuery(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.jQuery) return Promise.resolve();
  if (jqueryPromise) return jqueryPromise;
  jqueryPromise = new Promise<void>((resolve) => {
    const s = document.createElement('script');
    s.src = '/neg/vendor/jquery.min.js';
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.head.appendChild(s);
    setTimeout(resolve, 4000);
  });
  return jqueryPromise;
}

function loadScript(src: string): Promise<void> {
  if (loadedScripts.has(src)) return Promise.resolve();
  loadedScripts.add(src);
  return new Promise<void>((resolve) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.head.appendChild(s);
    setTimeout(resolve, 4000);
  });
}

const SKIP_INLINE_SNIPPET = [
  '_wpemojiSettings',
  'wp.i18n.setLocaleData',
  'ElementorProFrontendConfig',
  'elementorFrontendConfig',
];

const SKIP_SRC_PATTERN =
  /(webpack-pro\.runtime|webpack\.runtime|frontend-modules|regenerator-runtime|wp-polyfill|hooks\.min|i18n\.min|waypoints|jquery\/ui\/core|elements-handlers|frontend\.min\.js|cdn-cgi|webflow\.4a5efa|recaptcha|email-decode)/i;

type ExtractedScript = { src?: string; code?: string; skip?: boolean; type?: string };

// Inline HTML handlers (onclick="fn(...)") resolve functions on window. Scripts run through
// `new Function` keep their declarations local, so expose them on window afterward.
function collectExposedNames(code: string): string[] {
  const names = new Set<string>();
  const patterns = [
    /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g,
    /(?:^|[;{}\n])\s*var\s+([A-Za-z_$][\w$]*)/g,
  ];
  for (const re of patterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(code))) names.add(m[1]);
  }
  return Array.from(names);
}

function extractScripts(html: string): { cleanHtml: string; scripts: ExtractedScript[] } {
  const scripts: ExtractedScript[] = [];
  const cleanHtml = html.replace(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
    (match, attrs: string, body: string) => {
      const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
      const typeMatch = attrs.match(/\btype=["']([^"']+)["']/i);
      const src = srcMatch ? srcMatch[1] : undefined;
      const code = src ? '' : body.trim();
      const type = typeMatch ? typeMatch[1].toLowerCase() : '';
      const isJs =
        !type || type.includes('javascript') || type === 'module' || type === 'text/babel';
      // Keep non-JS script tags (e.g. application/json data blocks) in the DOM.
      if (!isJs) return match;
      const skip = src
        ? SKIP_SRC_PATTERN.test(src)
        : SKIP_INLINE_SNIPPET.some((t) => code.includes(t));
      scripts.push({ src, code, skip, type });
      return '';
    }
  );
  return { cleanHtml, scripts };
}

export function NegPage({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { cleanHtml, scripts } = useMemo(() => extractScripts(html), [html]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cancelled = false;

    const run = async () => {
      await loadJQuery();
      if (cancelled) return;
      for (const script of scripts) {
        if (cancelled) return;
        if (script.skip) continue;
        if (script.src) {
          await loadScript(script.src);
          if (cancelled) return;
        } else if (script.code) {
          try {
            const names = collectExposedNames(script.code);
            const expose = names
              .map(
                (name) =>
                  `try{if(typeof ${name}!=="undefined")window[${JSON.stringify(name)}]=${name};}catch(e){}`
              )
              .join(';');
            // eslint-disable-next-line no-new-func
            new Function(script.code + (expose ? '\n;' + expose : ''))();
          } catch (err) {
            console.warn('[NegPage script]', err);
          }
        }
      }
    };

    // let the DOM settle before running page scripts
    const timer = window.setTimeout(run, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [scripts]);

  // normalize stray relative links inside static content
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (
        !href ||
        href.startsWith('/') ||
        href.startsWith('#') ||
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('javascript:')
      )
        return;
      a.setAttribute('href', '/' + href.replace(/^\.?\//, ''));
    });
  }, [cleanHtml]);

  return <div ref={ref} dangerouslySetInnerHTML={{ __html: cleanHtml }} />;
}
